import { PARAMETER, GUIUNIT, VALUE, GROUP, OBJECT, DROPDOWN, CHECKBOX, FLOAT, COMPLEX, STRING,ERRORS_MESSAGES  } from '../constants';

export function createParameters(dataModel, output,taskName) {

    for (const key in dataModel) {
      let path = taskName;
      const element = dataModel[key];
      if (typeof element === OBJECT) {
        path += "." + key;
        if (element.type === GROUP) {
         
          createParameters(element, output,path);
        }
        else if (element.type === PARAMETER) {
          for (const propKey in element) {
            if (typeof element[propKey] === OBJECT) {
              if (propKey === GUIUNIT) {
                if (output[key] === undefined) {
                  output[key] = { GUIUNIT : element[propKey].guiunit }
                }
                else {
                  output[key].guiunit = element[propKey].value;
                }
              }
              else if (propKey === VALUE
                || element[propKey].ui_type == DROPDOWN
                || element[propKey].ui_type == CHECKBOX) {
                if (output[key] === undefined) {
                  output[key] = { VALUE : element[propKey].value,path, "value_type": element[propKey].value_type }
                }
                else {
                  output[key].value = element[propKey].value;
                }
              }
   
            }
          }
        }
      }
  
    }
  }
 
export const hasCommaOrSemiColon = (input) =>{
  if(typeof input !== 'string') 
    return false;
  return input.includes([',']) || input.includes([';'])
}

export const hasAnEntry = (input)=>{
  return input.length > 0;
}

export const isFloatNumber = (input) => {
  const numberRegex = /^(?!(-)?Infinity$)[+-]?\d+(\.\d+)?$/;

  const value=typeof input === 'string' ? input.replace(/['"]+/g, '') : input;
  if(['Inf','-Inf'].includes(value)){
    return true;
  }
  return numberRegex.test(value) 
}

export const isValidComplexNumber=(inputString)=>{
  const trimmedInput = inputString.replace(/['"]+/g, '');
  const complexRegex = /^(?:(?<real>\d+(?:(?:\.\d+)?(?:e[+\-]\d+)?)?)?(?:[+\-]))?(?<imaginary>\d+(?:(?:\.\d+)?(?:e[+\-]\d+)?)?)?[iI]$/ 
    return complexRegex.test(trimmedInput) || isFloatNumber(trimmedInput)
}

export const isVectorHasAllValidEntries = (input) =>{
  const inputRowStrings = input?.toString().split(';');
    let isValidEntry=true;
    for(let i=0;i<inputRowStrings.length;i++){
        const inputColumnStrings = inputRowStrings[i]?.split(',');
        for(let j=0;j<inputColumnStrings.length;j++){
          const entry=inputColumnStrings[j];
          console.log(entry +' : ',isValidComplexNumber(entry) + ' , isFloat:'+ isFloatNumber(entry));
          console.log('--------------------------------');
          if(entry.trim().length === 0){
            isValidEntry= false;
            break;
          }
          if(entry.length > 0 && !isValidComplexNumber(entry) && !isFloatNumber(entry) && isValidEntry){
              isValidEntry= false;
              break;
          }
        }
        if(!isValidEntry){
          break;
        }
    }
    return isValidEntry;
}  

export const getRequiredError = (value, errorRule) => {
  if(value?.length === 0 || value == null || value == undefined) {
    return [ERRORS_MESSAGES[errorRule.messageKey]];
  }
  return [];
}

export const getInputCheckError = (item, errorRule,isVectorValidationRequired) => {
  let errorFound=false;
  switch(item.value_type){
    case STRING : break;
    case COMPLEX :if(!isValidComplexNumber(item.value)){
                    errorFound=true;
                  }
                  break;
    case FLOAT : 
                  if(!isVectorValidationRequired){
                    errorFound = !isFloatNumber(item.value);
                  }else{
                    errorFound= !isVectorHasAllValidEntries(item.value);
                  }
                  break;
  }
  if(errorFound)
   return [ERRORS_MESSAGES[errorRule.messageKey]];
  
   return [];
}

export const getRangeCheckError = (value, errorRule) => {
    if (parseFloat(value) < errorRule?.condition?.minValue || (value === "" && errorRule?.condition?.minValue !== undefined)) {
      return [ERRORS_MESSAGES[errorRule.messageKey][0].replace('[MIN]', errorRule?.condition?.minValue)];
    }
    if (parseFloat(value) > errorRule?.condition?.maxValue || (value === "" && errorRule?.condition?.maxValue !== undefined)) {
      return [ERRORS_MESSAGES[errorRule.messageKey][1].replace('[MAX]', errorRule?.condition?.maxValue)];
    }
    if (parseFloat(value) === errorRule?.condition?.excluded || (value === "" && errorRule?.condition?.excluded !== undefined)) {
      return [ERRORS_MESSAGES[errorRule.messageKey][2].replace('[VALUE]', errorRule?.condition?.excluded)];
    }
    return [];
}

export const getValidationRuleErrors = (item,isVectorValidationRequired) => {
  let errors = [];
  let isTypeVerified=false;
  if(hasAnEntry(item.value)){
    isTypeVerified=true;
    const InputTypeCheckError = getInputCheckError(item, { messageKey:'InvalidInput'},isVectorValidationRequired); 
    if(InputTypeCheckError.length > 0){
      errors = [...errors,InputTypeCheckError]
    }
  }

  if (item.validation_rules && item.validation_rules.length) {
    for (let errorRule of item.validation_rules) {
      switch (errorRule.type) {
        case 'Required': 
                const Requirederror = getRequiredError(item.value, errorRule); 
                if(Requirederror.length > 0){
                  errors = [...errors,Requirederror]
                }
                break;
        case 'InputCheck':
                if(!isTypeVerified){
                  const InputCheckerrors = getInputCheckError(item, errorRule,isVectorValidationRequired);
                  if(InputCheckerrors.length > 0){
                    errors = [...errors,InputCheckerrors]
                  } 
                } 
                break;
        case 'RangeCheck': 
                const RangeCheckerrors = getRangeCheckError(item.value, errorRule);
                if(RangeCheckerrors.length > 0){
                  errors = [...errors,RangeCheckerrors]
                }
                break;
      }
    }
  }
  return errors;
}

const extractPropertyFromObject = (obj, path) => {
  for (var i=0, path=path?.split('.'), len=path?.length; i<len; i++){
      obj = obj[path[i]];
  };
  return obj;
};

export const isDimensionErrorExist =(displayJson,path)=>{
  let ModelProperty={};
    let inputPath=typeof path === 'object' ? path.path : path;
    if(typeof inputPath === 'string'){ 
      let splitPath = inputPath.split('.');
      const group= displayJson.find((obj)=> obj?.path === splitPath[0])
      splitPath.splice(0,1);
      splitPath.splice(splitPath.length-1,1);
      ModelProperty = extractPropertyFromObject(group,splitPath.join('.'));
      if(ModelProperty.hasOwnProperty('isErrorMessages')){
       const foundItem = ModelProperty.isErrorMessages.includes(ERRORS_MESSAGES['DimensionMismatch'])
       if(foundItem){
        return [ERRORS_MESSAGES['DimensionMismatch']];
       }
      }
    }

   return []; 
}
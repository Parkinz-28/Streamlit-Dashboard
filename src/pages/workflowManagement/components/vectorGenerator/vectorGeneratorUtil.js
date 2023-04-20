import { INVALID_NUMBER, VECTOR_VALUE_UNIQUE, INVALID_INPUT, PARAMETER, GROUP, FLOAT, COMPLEX, DEFAULTVECTORTABNAME } from "../../../../core/constants";

export const getFilteredParameters = (taskParameters, existingParameters) => {
  const Names = Object.keys(existingParameters);
  const lastParameter = Names[Names.length - 1];
  return getNewParameters(taskParameters, existingParameters, lastParameter);
}

export const getNewParameters = (taskParameters, existingParameters, lastParameter = null) => {
  const Names = Object.keys(existingParameters);
  return taskParameters.filter(parameter => (!Names.includes(parameter) || lastParameter === parameter))
    .map((parameter, index) => {
      return { id: parameter, label: parameter, selected: lastParameter === parameter }
    })
}

export const getAllParametersNames = (modelData) => {
  let parametersNames = [];
  parametersNames = getParametsList(modelData);
  return parametersNames;
}

export const getParametsList = (modelData) => {
  let getParametersNames = [];
  if (modelData) {
    Object.values(modelData).forEach((item) => {
      if (item.type === PARAMETER) {
        if ((item.value?.value_type === FLOAT || item.value?.value_type === COMPLEX) && item.value?.isEnabled)
          getParametersNames.push(item.displayName)
      }
      if (item.type === GROUP) {
        const groupParams = getParametsList(item.nodes);
        getParametersNames.push(...groupParams)
      }
    })
  }
  return getParametersNames;
}

function cartesian(...args) {
  var r = [], max = args.length - 1;
  function helper(arr, i) {
    for (var j = 0, l = args[i]?.length; j < l; j++) {
      var a = arr.slice(0); // clone arr
      a.push(args[i][j]);
      if (i === max)
        r.push(a);
      else
        helper(a, i + 1);
    }
  }
  helper([], 0);
  return r;
}

export const getParameterVectorValues = (parameterInputs) => {
  const input = cartesian(...parameterInputs);
  let outputArray = []
  for (var i = 0; i < input[0]?.length; i++) {
    let parameterVector = "";
    for (var j = 0; j < input?.length; j++) {
      parameterVector += ',' + input[j][i];
    }
    outputArray.push(parameterVector.substring(1));
  }
  return outputArray;
}

export const getParameterVectors = (source) => {
  const vectorGenerator = Object.values(source);
  let prameterVectors = getParameterVectorValues(vectorGenerator);
  let vectorValues = [];
  Object.keys(source).forEach((key, index) => {
    vectorValues.push({
      parameterName: key,
      parameterVectorValue: prameterVectors[index]
    })
  });
  return vectorValues
}

export const updateParameterValues = (modelData, vectorresults) => {
  const inputParameterNames = vectorresults.map(function (vectorresult) { return vectorresult.parameterName });
  let newModelData = { ...modelData };
  if (newModelData) {
    Object.values(newModelData).forEach((item) => {
      if (item.type === PARAMETER) {
        if (item?.value) {
          if (item?.value?.isVectorGenerated === true) {
            item.value.value = '';
            item.value.isVectorGenerated = false;
          }
        }
        if (inputParameterNames.includes(item.displayName)) {
          const param = vectorresults.find((param) => param.parameterName === item.displayName)
          delete item.binding
          item.value.value = param.parameterVectorValue;
          item.value.isVectorGenerated = true;
        }
      }
      if (item.type === GROUP) {
        return updateParameterValues(item.nodes, vectorresults);
      }
    })
  }
  return newModelData;
}

export const hasAnyDuplicateValues = (inputs) => {
  inputs = inputs?.map((input)=>{
   return input.toString();
  })
  return (new Set(inputs)).size !== inputs.length;
}

export const isValidForm = (vectorGeneratorSource, formErrors) => {
  const isGeneratorHasAnyInputs = Object.keys(vectorGeneratorSource || {}).length > 0;
  const hasAnyErrors = Object.keys(formErrors || {}).length > 0;
  return (isGeneratorHasAnyInputs && !hasAnyErrors)
}

export const getParameterErrorIfAny = (parameterValues) => {
  const anyBlanks = parameterValues?.find((param) => param === '');
  const isNotNumber = parameterValues?.filter((param) => isNaN(param));

  if (anyBlanks !== undefined)
    return INVALID_INPUT;

  if (isNotNumber.length > 0)
    return INVALID_NUMBER;

  if (hasAnyDuplicateValues(parameterValues))
    return VECTOR_VALUE_UNIQUE;

  return null;
}

export const removeFormError = (formErrors, parameterName) => {
  delete formErrors[parameterName];
  return formErrors;
}
export const removeParameterValueError = (parameterValuseErrors, parameterName) => {
  delete parameterValuseErrors[parameterName];
  return parameterValuseErrors;
}
export const checkDuplicateValidations = (inputArrya) => {
  let duplicate = [];
  for (let i = 0; i < inputArrya.length; i++) {
    for (let j = i + 1; j < inputArrya.length; j++) {
      if (inputArrya[i] && inputArrya[i]?.toString() === inputArrya[j]?.toString() && inputArrya[j]) {
        duplicate.push(j)
        duplicate.push(i)
      }
    }
  }
  let uniq = [...new Set(duplicate)];
  return uniq;
}

export const checkEmptyValidations = (inputArrya) => {
  let duplicate = [];
  for (let i = 0; i < inputArrya?.length; i++) {
    if (inputArrya[i] === '') {
      duplicate.push(i);
    }
  }
  return duplicate;
}

export const updateAllInputsValidations = (vectorgeneratorSource) => {
  let formerrors = {};
  let paramerterValueErrors = {};
  Object.keys(vectorgeneratorSource).forEach((key, index) => {
    let tempArray = [];
    const parameter = vectorgeneratorSource[key];
    for (let i = 0; i <= parameter?.length; i++) {
      if (parameter[i] === '') {
        formerrors[key] = INVALID_INPUT;
        tempArray.push(i);
        paramerterValueErrors[key] = tempArray;
      }
    }
    if (formerrors[key] !== INVALID_INPUT) {
      let duplicatesArray = checkDuplicateValidations(parameter);
      if (duplicatesArray.length > 0) {
        formerrors[key] = VECTOR_VALUE_UNIQUE;
        paramerterValueErrors[key] = duplicatesArray;
      }
    }
  });
}

export const formatInputMetaData = (data) => {
  if(data?.vectorGeneratorSource){
    let inputMetaData= data?.vectorGeneratorSource[DEFAULTVECTORTABNAME];
    Object.keys(inputMetaData).forEach((key, index) => {
      inputMetaData[key]=inputMetaData[key].map((value)=>{
        if(!isNaN(value)){
          return parseFloat(value);
        }
        return value;
      })
    });
  }
  return data;
};
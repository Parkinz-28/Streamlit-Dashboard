import { SOURCE_NODE_UNDEFINED_MSG, PARAMETER, GUIUNIT, VALUE, GROUP, OBJECT, DROPDOWN, CHECKBOX, FLOAT, CSV, COMPLEX, STRING, ERRORS_MESSAGES, EMPTY_VAL, INF, NEGATIVE_INF, EMPTY_VALUE, MODEL_KEYS, TSEMODEL_KEYS, REQUIRED, PARAMETER_DIMENSION} from '../constants';
import { convertVectorArrayToString, splitByChar, hasAnEntry } from './misc';
import { trimSpecialchars, getVectorType } from './vectorValidation';
import { floatRegex, NumberwithSeparator, COMPLEXNUMBERREGEX, ExponentialRegex, FileExtensionCheckRegex } from '@core/utilities/regex';
import { vectorType, messageKeys } from "../enums";


export const isDimensionsAllowed = (additional_configuration) => {
  return additional_configuration?.InputParameterDimensionType === PARAMETER_DIMENSION.OneDimension || additional_configuration?.InputParameterDimensionType === PARAMETER_DIMENSION.TwoDimension;
}

// This Function is for adding spaces after comma in the tooltip.
export const addSpaceAfterCommas = (str) => {
  return str.replace(/,/g, ', ');
};

export function createParameters(dataModel, output, taskName) {

  for (const key in dataModel) {
    let path = taskName;
    const element = dataModel[key];
    if (typeof element === OBJECT) {
      if (element.type === GROUP) {
        path += "." + key;
        createParameters(element, output, path);
      }
      else if (element.type === PARAMETER) {
        path += "." + element['displayName'];
        for (const propKey in element) {
          let name = element['displayName'];
          if (typeof element[propKey] === OBJECT) {
            if (propKey === GUIUNIT) {
              if (output[name] === undefined) {
                output[name] = { GUIUNIT: element[propKey].guiunit }
              }
              else {
                output[name].guiunit = element[propKey].value;
              }
            }
            else if (propKey === VALUE
              || element[propKey].ui_type == DROPDOWN
              || element[propKey].ui_type == CHECKBOX) {
              if (output[name] === undefined) {
                output[name] = { VALUE: element[propKey].value, path, "value_type": element[propKey].value_type }
              }
              else {
                output[name].value = element[propKey].value;
              }
            }

          }
        }
      }
    }

  }
}

//This function to get the output data along with parameter path for Export to CSV 
export function createExportToCSV(dataModel, output, taskName) {
  for (const key in dataModel) {
    let path = '';
    if (taskName !== undefined) {
      path = taskName;
    }
    const element = dataModel[key];
    if (typeof element === OBJECT) {
      if (element.type === GROUP) {
        path += key;
        createExportToCSV(element, output, path);
      }
      else if (element.type === PARAMETER) {
        path += "." + key;
        for (const propKey in element) {
          let name = element['displayName'];
          if (typeof element[propKey] === OBJECT) {
            if (propKey === GUIUNIT) {
              if (output[name] === undefined) {
                output[name] = { GUIUNIT: element[propKey]?.guiunit }
              }
              else {
                output[name].guiunit = element[propKey]?.value;
              }
            }
            else if (propKey === VALUE
              || element[propKey].ui_type == DROPDOWN
              || element[propKey].ui_type == CHECKBOX) {
              if (output[name] === undefined) {
                output[name] = { VALUE: element[propKey]?.value, path, "value_type": element[propKey]?.value_type }
              }
              else {
                output[name].value = element[propKey]?.value;
              }
            }

          }
        }
      }
    }

  }
}
// Get parameter for binding
export function createParametersForBinding(dataModel, output, taskName) {
  for (const key in dataModel) {
    let path = taskName;
    const element = dataModel[key];
    if (typeof element === OBJECT) {
      if (element.type === GROUP) {
        path += "." + key;
        createParametersForBinding(element, output, path);
      }
      else if (element.type === PARAMETER) {
        path += "." + key;
        for (const propKey in element) {
          let dName = path.split(".");
          let name = dName[dName.length - 1];
          if (typeof element[propKey] === OBJECT) {
            if (propKey === GUIUNIT) {
              if (output[name] === undefined) {
                output[name] = { GUIUNIT: element[propKey].guiunit }
              }
              else {
                output[name].guiunit = element[propKey].value;
              }
            }
            else if (propKey === VALUE
              || element[propKey].ui_type == DROPDOWN
              || element[propKey].ui_type == CHECKBOX) {
              if (output[name] === undefined) {
                output[name] = { VALUE: element[propKey].value, path, "value_type": element[propKey].value_type, "displayName": element.displayName }
              }
              else {
                output[name].value = element[propKey].value;
              }
            }

          }
        }
      }
    }

  }
}

export const hasCommaOrSemiColon = (input) => {
  let stringValue = convertVectorArrayToString(input);
  stringValue = trimSpecialchars(stringValue);
  return stringValue?.toString().includes(',') || stringValue?.toString().includes(';')
}

/**
 * if condition for checking MCT to should be removed in future and handled in datamodel
 * Bug ids #28117 & #28134
 */
export const isFloatNumber = (input, isMctNode = false, isTSENode = false) => {
  if (input?.toString().includes("\"") || input?.toString().includes("'")) {
    return false;
  }

  const value = typeof input === 'string' ? input.replace(/['"]+/g, '') : input;

  /**
 * if condition for checking TSE to should be removed in future and handled in datamodel
 * Bug ids #39455
 */
  if (value === TSEMODEL_KEYS.NOT_APPLICABLE && isTSENode) {
    return true;
  }

  /**
 * if condition for checking MCT to should be removed in future and handled in datamodel
 * Bug ids #28117 & #28134
 */
  if ([INF, NEGATIVE_INF].includes(value) && isMctNode) {
    return true;
  }
  if (value.toString()?.match(ExponentialRegex)) {
    return true;
  }
  return floatRegex.test(value);
}

/**
 * if condition for checking MCT to should be removed in future and handled in datamodel
 * Bug ids #28117 & #28134
 */
export const isValidComplexNumber = (inputString, isVectorValidationRequired = false) => {
  if (inputString?.toString().includes("\"") || inputString?.toString().includes("'")) {
    return false;
  }

  const trimmedInput = inputString ? inputString.toString().trim().replace(/['"]+/g, '') : '';
  /**
  * if condition for checking MCT to should be removed in future and handled in datamodel
  * Bug ids #28117 & #28134
  */
  return COMPLEXNUMBERREGEX.test(trimmedInput);
}

/**
 * if condition for checking MCT to should be removed in future and handled in datamodel
 * Bug ids #28117 & #28134
 */
export const isVectorHasAllValidEntries = (item, isComplexAllowed, isVectorValidationRequired = false) => {
  const input = item.value;
  const isVectorGenerated = item.isVectorGenerated;
  const isBinding = item.isBinding;

  if ((input === EMPTY_VALUE) && isBinding) {
    return false;
  }

  const isNullInVectorValue = (input, isVectorGenerated) => {
    if ((input === EMPTY_VAL) && isVectorGenerated) {
      return false;
    }
    return true;
  }

  const isValidVectorByIgnoreLastComma = (input) => {
    if (input?.toString().includes(",")) {
      const inputStrings = input?.toString().split(',');
      if (inputStrings.length > 2) {
        const lastValue = inputStrings[inputStrings.length - 1];
        if (!hasAnEntry(lastValue)) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * if condition for checking MCT to should be removed in future and handled in datamodel
   * Bug ids #28117 & #28134
   */
  const isComplexNumberValid = (entry, isComplexAllowed) => { return isComplexAllowed ? isValidComplexNumber(entry, isVectorValidationRequired) : false }

  if (input?.toString().includes("\"") || input?.toString().includes("'") || input === "," || input === ";") {
    return false;
  }
  if (!isValidVectorByIgnoreLastComma(input)) {
    return false;
  }
  if (input?.toString().includes(",") && input?.toString().includes(";")) {
    const lastCharecter = input[input.length - 1];
    if (lastCharecter === ',') {
      return false;
    }
  }

  const inputRowStrings = splitByChar(input, ';');
  let isValidEntry = true;
  if (hasAnEntry(inputRowStrings)) {
    const lastValue = inputRowStrings[inputRowStrings.length - 1];
    if (!hasAnEntry(lastValue)) {
      isValidEntry = false;
    }
  }
  if (inputRowStrings && inputRowStrings?.length > 0) {
    for (let i = 0; i < inputRowStrings.length; i++) {
      const inputColumnStrings = inputRowStrings.length === 1 ? splitByChar(inputRowStrings[i], ',') : inputRowStrings[i].split(',');
      for (let j = 0; j < inputColumnStrings.length; j++) {
        const entry = inputColumnStrings[j];
        if (entry.trim().length === 0) {
          isValidEntry = false;
          break;
        }
        if (isNullInVectorValue(entry, isVectorGenerated)) {
          /**
          * if condition for checking MCT to should be removed in future and handled in datamodel
          * Bug ids #28117 & #28134
          */
          if (isComplexAllowed) {
            if (entry.length > 0 && !isComplexNumberValid(entry, isComplexAllowed) && isValidEntry) {
              isValidEntry = false;
              break;
            }
          } else if (entry.length > 0 && !isFloatNumber(entry, isVectorValidationRequired) && isValidEntry) {
            isValidEntry = false;
            break;
          }
        }
      }
      if (!isValidEntry) {
        break;
      }
    }
  }
  return isValidEntry;
}

export const getRequiredError = (valueObj, errorRule) => {
  const value = valueObj.value;
  if (value?.length === 0 || value == null || value == undefined || (value === EMPTY_VAL && valueObj.isBinding)) {
    return [ERRORS_MESSAGES[errorRule.messageKey]];
  }
  return [];
}

/**
 * To check the limit of minimum or maximum length
 */
export const getMinMaxLengthError = (valueObj, errorRule) => {
  const value = valueObj.value;
  if(value?.length > errorRule?.condition?.maxLimit){
    return [ERRORS_MESSAGES[errorRule.messageKey][1].replace('[MAX]', errorRule?.condition?.maxLimit)];
  };
  if(value?.length < errorRule?.condition?.minLimit){
    return [ERRORS_MESSAGES[errorRule.messageKey][0].replace('[MIN]', errorRule?.condition?.minLimit)];
  };
  return [];
};

/**
 * To check the file name extension, if user added extension in the entered filename
 */
 export const checkFileExtension = (valueObj, errorRule) => {
  const value = valueObj?.value?.toString();
  if(value.split(".").length > 1) {
    const extension = value?.match(FileExtensionCheckRegex);
    if(extension && !errorRule?.condition?.allowedExtensions?.includes(extension[0])){
      return [ERRORS_MESSAGES[errorRule.messageKey]?.replace('[EXTENSIONS]', errorRule?.condition?.allowedExtensions)];
    };
  }
  return [];
};

export const getInputCheckError = (item, errorRule, isVectorValidationRequired, isTSENode) => {
  let errorFound = false;
  switch (item.value_type) {
    case STRING: break;
    /**
   * if condition for checking MCT to should be removed in future and handled in datamodel
   * Bug ids #28117 & #28134
   */
    case COMPLEX: if (!isVectorHasAllValidEntries(item, true, isVectorValidationRequired)) {
      errorFound = true;
    }
      break;
    case FLOAT:
      if (!isVectorValidationRequired) {
        /**
       * if condition for checking MCT to should be removed in future and handled in datamodel
       * Bug ids #28117 & #28134
       */
        errorFound = !isFloatNumber(item.value, isVectorValidationRequired, isTSENode);
      } else {
        /**
        * if condition for checking MCT to should be removed in future and handled in datamodel
        * Bug ids #28117 & #28134
        */
        errorFound = !isVectorHasAllValidEntries(item, false, isVectorValidationRequired);
      }
      break;
    case CSV: {
      if (!item.value) {
        // If the value is empty, exit
        break;
      }
    
      if (typeof item.value !== STRING || !item.value.includes(";")) {
        // If the value does not contain rows separated by semicolons, it's invalid
        errorFound = true;
        break;
      }
    
      const rows = splitByChar(item.value, ";"); // Split input into rows
      const columnCount = rows[0]?.split(",").length; // Get the number of columns in the first row
    
      // Check if the first row has exactly 2 columns and all rows have exactly 2 columns
      const isValidCSV = columnCount === 2 && rows.every(row => row.split(",").length === 2);
    
      errorFound = !isValidCSV;
      break;
    }          
  }
  if (errorFound)
    return [ERRORS_MESSAGES[errorRule.messageKey]];

  return [];
}

export const getRangeCheckError = (value, errorRule) => {
  if(value === EMPTY_VALUE) return [];
  let parsedValue = parseFloat(value);
  const isValueINF = value === INF || value === NEGATIVE_INF;
  const isValidvalue =
    errorRule?.condition?.minValue !== undefined ||
    errorRule?.condition?.minValue >= 0;
  if (isValueINF) {
    if (
      value === NEGATIVE_INF &&
      isValidvalue
    ) {
      return [
        ERRORS_MESSAGES[errorRule.messageKey][0].replace(
          "[MIN]",
          errorRule?.condition?.minValue
        ),
      ];
    }
    parsedValue = value;
  }
  if (parsedValue < errorRule?.condition?.minValue || (value === "" && errorRule?.condition?.minValue !== undefined)) {
    return [ERRORS_MESSAGES[errorRule.messageKey][0].replace('[MIN]', errorRule?.condition?.minValue)];
  }
  if (parsedValue > errorRule?.condition?.maxValue || (value === "" && errorRule?.condition?.maxValue !== undefined)) {
    return [ERRORS_MESSAGES[errorRule.messageKey][1].replace('[MAX]', errorRule?.condition?.maxValue)];

  }
  if ((errorRule?.condition?.excluded !== undefined && errorRule?.condition?.excluded?.includes(parsedValue)) || (value === "" && errorRule?.condition?.excluded !== undefined)) {
    return [ERRORS_MESSAGES[errorRule.messageKey][2].replace('[VALUE]', errorRule?.condition?.excluded)];
  }
  return [];
}

const getNumberCheckError = (value, errorRule) => {
  if (value % 1 !== 0) {
    return [ERRORS_MESSAGES[errorRule.messageKey]];
  }
  return [];
}

const handleRequiredValidation = (value, errorRule) => {
  let errors = [];
  if (errorRule?.condition?.IsRequired) {
    const Requirederror = getRequiredError({ value: value }, errorRule);
    if (Requirederror.length > 0) {
      errors.push(...Requirederror);
    }
  }
  return errors;
};

const handleInputCheckValidation = (value, errorRule, isVectorValidationRequired, isTSENode, item, isAggregator) => {
  let errors = [];
  if ((isAggregator && item.value_type === CSV) || isTSENode) {
    const InputCheckerrors = getInputCheckError(item, errorRule, isVectorValidationRequired, isTSENode);
    if (InputCheckerrors.length > 0) {
      InputCheckerrors.forEach(error => {
        if (!errors.includes(error)) {
          errors.push(error);
        }
      });
    }
  }
  if (hasAnEntry(value) && value !== EMPTY_VAL) {
    const InputCheckerrors = getInputCheckError({ value: value, value_type: item.value_type }, errorRule, isVectorValidationRequired, isTSENode);
    if (InputCheckerrors.length > 0) {
      InputCheckerrors.forEach(error => {
        if (!errors.includes(error)) {
          errors.push(error);
        }
      });
    }
  }
  return errors;
};

const handleRangeCheckValidation = (value, errorRule) => {
  let errors = [];
  if (hasAnEntry(value) && value !== EMPTY_VAL) {
    const inputStrings = value?.toString().replace(';', ',').split(',');
    for (let val of inputStrings) {
      let rangeError = getRangeCheckError(val, errorRule);
      if (rangeError?.length > 0) {
        errors.push(...rangeError);
        break;
      }
    }
  }
  return errors;
};

const handleNumberCheckValidation = (value, errorRule) => {
  let errors = [];
  if (hasAnEntry(value) && value !== EMPTY_VAL) {
    const NumberCheckerrors = getNumberCheckError(value, errorRule);
    if (NumberCheckerrors.length > 0) {
      NumberCheckerrors.forEach(error => {
        if (!errors.includes(error)) {
          errors.push(error);
        }
      });
    }
  }
  return errors;
};

const handleLengthCheckValidation = (value, errorRule) => {
  let errors = [];
  if (errorRule?.condition?.minLimit || errorRule?.condition?.maxLimit) {
    const minimumLengthError = getMinMaxLengthError({ value: value }, errorRule);
    if (minimumLengthError.length > 0) {
      minimumLengthError.forEach(error => {
        if (!errors.includes(error)) {
          errors.push(error);
        }
      });
    }
  }
  return errors;
};

const handleFileExtensionCheckValidation = (value, errorRule) => {
  let errors = [];
  if (errorRule?.condition?.allowedExtensions) {
    const extensionCheckError = checkFileExtension({ value: value }, errorRule);
    if (extensionCheckError.length > 0) {
      extensionCheckError.forEach(error => {
        if (!errors.includes(error)) {
          errors.push(error);
        }
      });
    }
  }
  return errors;
};

const handleValidationRule = (value, errorRule, isVectorValidationRequired, isTSENode, item, isAggregator) => {
  let errors = [];
  switch (errorRule.type) {
    case 'Required':
      errors = handleRequiredValidation(value, errorRule);
      break;
    case 'InputCheck':
      errors = handleInputCheckValidation(value, errorRule, isVectorValidationRequired, isTSENode, item, isAggregator);
      break;
    case 'RangeCheck':
      errors = handleRangeCheckValidation(value, errorRule);
      break;
    case 'NumberCheck':
      errors = handleNumberCheckValidation(value, errorRule);
      break;
    case 'LengthCheck':
      errors = handleLengthCheckValidation(value, errorRule);
      break;
    case 'FileExtensionCheck':
      errors = handleFileExtensionCheckValidation(value, errorRule);
      break;
  }
  return errors;
};

const validateTolPct = (value, tolPctValidationRules, isVectorValidationRequired, isTSENode, item) => {
  let errors = [];
  item.value_type = "float";
  if (tolPctValidationRules) {
    for (let errorRule of tolPctValidationRules) {
      errors = [...errors, ...handleValidationRule(value, errorRule, isVectorValidationRequired, isTSENode, item)];
    }
  }
  return errors;
};
export const getValidationRuleErrors = (selectedNode, item, isVectorValidationRequired, isAggregator, isSourceNodeUndefined, isTSENode = false) => {
  let errors = [];
  if (isSourceNodeUndefined) {
    errors = [SOURCE_NODE_UNDEFINED_MSG];
  }
  //implicit validation of user entry based on additional_configuration
  if(!isVectorValidationRequired){
    isVectorValidationRequired =  selectedNode?.additional_configuration?.InputParameterDimensionType === PARAMETER_DIMENSION.OneDimension ||  selectedNode?.additional_configuration?.InputParameterDimensionType === PARAMETER_DIMENSION.TwoDimension
  }
  if (hasAnEntry(item.value)) {
    let valueType = getVectorType(item.value);
    const isScalar = (item, isTSENode) => {
      const InputTypeCheckError = getInputCheckError(item, { messageKey: messageKeys.InvalidInput }, false, isTSENode);
      if (InputTypeCheckError.length > 0 && !(item?.isBinding && item?.value === EMPTY_VAL)) {
        return false;
      }
      return true;
    }
    const is1D = (value) => {
      const InputTypeCheckError = getInputCheckError(item, { messageKey: messageKeys.InvalidInput }, isVectorValidationRequired, isTSENode);
      if (hasAnEntry(value) && value !== EMPTY_VAL && InputTypeCheckError?.length === 0) {
        if (vectorType.ONLYCOLUMNS === valueType) {
          return true;
        }
      }
      return false;
    }
    const is2D = (value) => {
      const InputTypeCheckError = getInputCheckError(item, { messageKey: messageKeys.InvalidInput }, isVectorValidationRequired, isTSENode);
      if (hasAnEntry(value) && value !== EMPTY_VAL && InputTypeCheckError?.length === 0 ) {
        if (vectorType.ROWSCOLUMNS === valueType || vectorType.ONLYROWS === valueType) {
          return true;
        }
      }
      return false;
    }
    let dimensionType = selectedNode?.additional_configuration?.InputParameterDimensionType;
    if (item?.InputParameterDimensionType !== undefined) {
      dimensionType = item?.InputParameterDimensionType;
      if (dimensionType === PARAMETER_DIMENSION.OneDimension || dimensionType === PARAMETER_DIMENSION.TwoDimension) {
        isVectorValidationRequired = true;
      }
    }
    switch (dimensionType) {
      case 'Scalar':
        const isScalarValue = isScalar(item, isTSENode);
        if (!isScalarValue) {
          errors = [...errors, ERRORS_MESSAGES[messageKeys.InvalidInput]]
        }
        break;
      case '1D':
        if (hasAnEntry(item.value)) {
          const isScalarValue = isScalar(item, isTSENode)
          let is1Dimension = is1D(item.value);
          if (!(isScalarValue || is1Dimension)) {
            errors = [...errors, ERRORS_MESSAGES[messageKeys.InvalidInput]]
          }
        }
        break;
      case '2D':
        if (hasAnEntry(item.value)) {
          const isScalarValue = isScalar(item, isTSENode)
          let is1Dimension = is1D(item.value);
          let is2Dimension = is2D(item.value);
          if (!(isScalarValue || is1Dimension || is2Dimension)) {
            errors = [...errors, ERRORS_MESSAGES[messageKeys.InvalidInput]]
          }
        }
        break;
      default: break;
    }
  }

  if (hasAnEntry(item.value) && !item.hasOwnProperty('validation_rules')) {
    const InputTypeCheckError = getInputCheckError(item, { messageKey: messageKeys.InvalidInput }, isVectorValidationRequired, isTSENode);
    if (InputTypeCheckError.length > 0) {
      errors = [...errors, InputTypeCheckError]
    }
  }

  const isRequiredValidationAvailable = item?.validation_rules?.some(rule => rule.type === "Required");
  // We are adding below check for Dropdown implicitly because we will not be having validation_rules for Dropdown
  if (item?.ui_type === "Dropdown" && !isRequiredValidationAvailable && !(item.options.includes(item?.value))) {
    errors = [...errors, ERRORS_MESSAGES?.Required];
  }

  // We are adding below check for Checkbox implicitly because we will not be having validation_rules for Checkbox
  if (item?.ui_type === "Checkbox" && !isRequiredValidationAvailable && ((item.value ?? "").toString().length === 0 || item.value === "null")) {
    errors = [...errors, ERRORS_MESSAGES?.Required];
  }

  if (item.validation_rules && item.validation_rules.length) {
    for (let errorRule of item.validation_rules) {
      errors = [...errors, ...handleValidationRule(item.value, errorRule, isVectorValidationRequired, isTSENode, item, isAggregator)];
    }
  }
  if(item?.tolMinValidationRules && item?.tolMaxValidationRules)
    {
    errors = [...errors, ...handleValidationRule(item.tolPctMin, item.tolMinValidationRules[0], isVectorValidationRequired, isTSENode, item)];
    errors = [...errors, ...handleValidationRule(item.tolPctMax, item.tolMaxValidationRules[0], isVectorValidationRequired, isTSENode, item)];
    }
  errors = [...new Set(errors)];
  return errors;
}

const handleValidation = (errors, validationFunc, target, errorRule, condition = true) => {
  if (condition) {
    const newErrors = validationFunc(target, errorRule);
    if (newErrors?.length > 0) {
      errors = [...errors, ...newErrors];
    }
  }

  return errors;
};

const validateRequired = (errors, value, tolPCTMax, tolPctMin, errorRule) => {
  const requiredErrorFunc = getRequiredError;
  errors = handleValidation(errors, requiredErrorFunc, value, errorRule, Object.keys(value).length > 0);
  errors = handleValidation(errors, requiredErrorFunc, tolPCTMax, errorRule, tolPCTMax[MODEL_KEYS.ValidationRules][0].type === REQUIRED);
  errors = handleValidation(errors, requiredErrorFunc, tolPctMin, errorRule, tolPctMin[MODEL_KEYS.ValidationRules][0].type === REQUIRED);
  return errors;
};

const validateInputCheck = (errors, value, tolPCTMax, tolPctMin, errorRule) => {
  const inputCheckErrorFunc = (target, rule) => getInputCheckError(target, rule, true, false);
  errors = handleValidation(errors, inputCheckErrorFunc, value, errorRule, hasAnEntry(value.value) && value.value !== EMPTY_VAL && Object.keys(value).length > 0);
  errors = handleValidation(errors, getInputCheckError, tolPCTMax, errorRule, hasAnEntry(tolPCTMax.value) && tolPCTMax.value !== EMPTY_VAL);
  errors = handleValidation(errors, getInputCheckError, tolPctMin, errorRule, hasAnEntry(tolPctMin.value) && tolPctMin.value !== EMPTY_VAL);
  return errors;
};

const validateRangeCheck = (errors, value, tolPCTMax, tolPctMin, errorRule) => {
  const rangeCheckErrorFunc = getRangeCheckError;
  errors = handleValidation(errors, rangeCheckErrorFunc, value.value, errorRule, hasAnEntry(value.value) && value.value !== EMPTY_VAL && Object.keys(value).length > 0);
  errors = handleValidation(errors, rangeCheckErrorFunc, tolPCTMax.value, errorRule, hasAnEntry(tolPCTMax.value) && tolPCTMax.value !== EMPTY_VAL);
  errors = handleValidation(errors, rangeCheckErrorFunc, tolPctMin.value, errorRule, hasAnEntry(tolPctMin.value) && tolPctMin.value !== EMPTY_VAL);
  return errors;
};



const extractPropertyFromObject = (obj, path) => {
  for (let i = 0, path = path?.split('.'), len = path?.length; i < len; i++) {
    obj = obj[path[i]];
  };
  return obj;
};

export const isDimensionErrorExist = (displayJson, path) => {
  let ModelProperty = {};
  let inputPath = typeof path === 'object' ? path.path : path;
  if (typeof inputPath === 'string') {
    let splitPath = inputPath.split('.');
    const group = displayJson.find((obj) => obj?.path === splitPath[0])
    splitPath.splice(0, 1);
    splitPath.splice(splitPath.length - 1, 1);
    ModelProperty = extractPropertyFromObject(group, splitPath.join('.'));
    if (ModelProperty.hasOwnProperty('isErrorMessages')) {
      const foundItem = ModelProperty.isErrorMessages.includes(ERRORS_MESSAGES[messageKeys.DimensionMismatch])
      if (foundItem) {
        return [ERRORS_MESSAGES[messageKeys.DimensionMismatch]];
      }
    }
  }

  return [];
}

export const getParameterByName = (parameterName, inputModel) => {
  let outputParamObject = {};
  Object.values(inputModel).forEach((item, index) => {
    if (item.type == GROUP) {
      let param = item;
      Object.values(param).forEach((items) => {
        if (items.type == PARAMETER && items.displayName === parameterName) {
          outputParamObject = items
        }
      });
    }
  });
  return outputParamObject
}

export const setPropValue = (obj, path, value) => {
  const getProperty = (obj, parts, value) => {
    if (parts == undefined || parts.length == 0)
      return null;
    if (parts.length == 1) {
      obj[parts[0]] = value;
      return obj[parts[0]];
    }
    else {
      if (obj[parts[0]])
        return getProperty(obj[parts[0]], parts.slice(1), value);
    }
  }
  const parts = path.split('.');
  return getProperty(obj, parts, value);
}

/**
 * 
 * @param {* } label 
 * @returns convert label in italic form and return
 */
export const replaceNulltoItalic = (label) => {
  if (label.includes(EMPTY_VAL)) {
    return label.replace(/null/g, '<i>null</i>');
  } else {
    return label
  }
}




export const getParsedValues = (value) => {
  if (value !== EMPTY_VALUE && value !== undefined && !isNaN(value)) {
    const convertedNumber = parseFloat(value);
    value = convertedNumber;
  }
  else if (NumberwithSeparator.test(value)) {
    if (value.includes(",") && value.includes(";")) {
      const parts = value.split(";");
      const parsedValues = parts.map(part => {
        const subParts = part.split(",");
        const parsedSubValues = subParts.map(subPart => {
          const parsedNumValue = parseFloat(subPart)
          return isNaN(parsedNumValue) ? "" : parsedNumValue;
        })
        return parsedSubValues.join(",")
      })
      value = parsedValues.join(';')
    }
    else if (value.includes(",")) {
      const parts = value.split(",")
      const parsedValues = parts.map(part => {
        const parsedNumValue = parseFloat(part)
        return isNaN(parsedNumValue) ? "" : parsedNumValue;
      })
      value = parsedValues.join(',')
    }
    else if (value.includes(";")) {
      const parts = value.split(";")
      const parsedValues = parts.map(part => {
        const parsedNumValue = parseFloat(part)
        return isNaN(parsedNumValue) ? "" : parsedNumValue;
      })
      value = parsedValues.join(";")
    }
  }
  return value;
}

export const objectFilteringAndSorting = (obj) => {
  const result = {};
  for (const key in obj) {
    if (typeof obj[key] === "object" && !Array.isArray(obj[key])) {
      result[key] = obj[key];
    }
  }
  const sortedKeys = Object.keys(result).sort(
    (a, b) => result[a].order - result[b].order
  );
  const orderedResult = {};
  sortedKeys.forEach((key) => {
    orderedResult[key] = result[key];
  });
  return orderedResult;
};

export const getMetaDataKey = (inputMetaDataDetails) => {
  return Object.keys(inputMetaDataDetails?.aliases || {})?.length === 0
    ? "V1"
    : `V${
        parseInt(
          Object.keys(inputMetaDataDetails?.aliases)?.pop()?.replace("V", "")
        ) + 1
      }`;
};

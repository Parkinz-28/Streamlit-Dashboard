import { SOURCE_NODE_UNDEFINED_MSG, PARAMETER, GUIUNIT, VALUE, GROUP, OBJECT, DROPDOWN, CHECKBOX, FLOAT, COMPLEX, STRING, ERRORS_MESSAGES, EMPTY_VAL, INF, NEGATIVE_INF, EMPTY_VALUE, MODEL_KEYS, TSEMODEL_KEYS, REQUIRED } from '../constants';
import { convertVectorArrayToString, splitByChar, hasAnEntry } from './misc';
import { trimSpecialchars, getVectorType } from './vectorValidation';
import { floatRegex, NumberwithSeparator, COMPLEXNUMBERREGEX, ExponentialRegex } from '@core/utilities/regex';
import { vectorType, messageKeys } from "../enums";
import { extractAliasName } from "@core/utilities/metaDataUtilities";
import useMetaDataService from "@core/utilities/useMetaDataService";


export const isDimensionsAllowed = (additional_configuration) => {
  return additional_configuration?.InputParameterDimensionType === '1D' || additional_configuration?.InputParameterDimensionType === '2D';
}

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

export const getValidationRuleErrors = (selectedNode, item, isVectorValidationRequired, isAggregator, isSourceNodeUndefined, isTSENode = false) => {
  let errors = [];
  if (isSourceNodeUndefined) {
    errors = [SOURCE_NODE_UNDEFINED_MSG];
  }
  //implicit validation of user entry based on additional_configuration
  if(!isVectorValidationRequired){
    isVectorValidationRequired = item?.InputParameterDimensionType === '1D' || item?.InputParameterDimensionType === '2D'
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
    }
    switch (dimensionType) {
      case 'Scalar':
        const isScalarValue = isScalar(item, isTSENode);
        if (!isScalarValue) {
          errors = [...errors, ERRORS_MESSAGES[messageKeys.InvalidInput]]
        }
        break;
      case '1D':
        if (hasAnEntry(item.value) && item.value !== EMPTY_VAL) {
          const isScalarValue = isScalar(item, isTSENode)
          let is1Dimension = is1D(item.value);
          if (!(isScalarValue || is1Dimension)) {
            errors = [...errors, ERRORS_MESSAGES[messageKeys.InvalidInput]]
          }
        }
        break;
      case '2D':
        if (hasAnEntry(item.value) && item.value !== EMPTY_VAL) {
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

  if (item.validation_rules && item.validation_rules.length) {
    for (let errorRule of item.validation_rules) {
      switch (errorRule.type) {
        case 'Required':
          if (errorRule?.condition?.IsRequired) {
            const Requirederror = getRequiredError(item, errorRule);
            if (Requirederror.length > 0) {
              errors = [...errors, ...Requirederror]
            }
          }
          break;
        case 'InputCheck':
          if (isAggregator) { // TODO: try remove this InputCheck case since its been implicit validation implemented in above code.
            const InputCheckerrors = getInputCheckError(item, errorRule, isVectorValidationRequired, isTSENode);
            if (InputCheckerrors.length > 0) {
              errors = [...errors, ...InputCheckerrors]
            }
          }
          break;
        case 'RangeCheck':
          if (hasAnEntry(item.value) && item.value !== EMPTY_VAL) {
            const inputStrings = item?.value?.toString().replace(';', ',').split(',');
            for (let value of inputStrings) {
              let rangeError = getRangeCheckError(value, errorRule);
              if (rangeError?.length > 0) {
                errors = [...errors, ...rangeError]
                break;
              }
            }
          }
          break;
        case 'NumberCheck':
          if (hasAnEntry(item.value) && item.value !== EMPTY_VAL) {
            const NumberCheckerrors = getNumberCheckError(item.value, errorRule);
            if (NumberCheckerrors.length > 0) {
              errors = [...errors, ...NumberCheckerrors]
            }
          }
          break;
      }
    }
  }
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

const getErrors = (errors, errorRule, value, tolPCTMax, tolPctMin) => {
  switch (errorRule.type) {
    case "Required":
      errors = validateRequired(errors, value, tolPCTMax, tolPctMin, errorRule);
      break;
    case "InputCheck":
      errors = validateInputCheck(errors, value, tolPCTMax, tolPctMin, errorRule);
      break;
    case "RangeCheck":
      errors = validateRangeCheck(errors, value, tolPCTMax, tolPctMin, errorRule);
      break;
  }
  return errors;
};

export const getValidationRuleErrorsForMMT = (value, tolPCTMax, tolPctMin) => {
  let value_validationRules = value[MODEL_KEYS.ValidationRules];
  let tolPCTMax_validationRules = tolPCTMax[MODEL_KEYS.ValidationRules];
  let errors = [];
  if (value_validationRules) {
    for (let errorRule of value_validationRules) {
      errors = getErrors(errors, errorRule, value, tolPCTMax, tolPctMin);
    }
  }
  else if(tolPCTMax_validationRules) {
    for (let errorRule of tolPCTMax_validationRules) {
      errors = getErrors(errors, errorRule, value, tolPCTMax, tolPctMin);
    }
   
  }
  errors = errors.filter((value, index) => {
    return errors.indexOf(value) === index;
  });
  return errors;
}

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

// method setup all the data which is required for node data binding
export const setupNodeBindingData = ({ sourceParamValue, sourceParamUnitValue, sourceNodeId, sourceParamterOrigin,
  sourceParameterPath, sourceParameterName, inputMetaDataDetails, bindingItemValue,
  targetParameterDetails }) => {

  const { getNewBindingAlias } = useMetaDataService(inputMetaDataDetails);
  const allBindingKeys = inputMetaDataDetails?.aliases ? Object.keys(inputMetaDataDetails.aliases) : [];
  const editBindingKey =  extractAliasName(bindingItemValue)

  // creating metadata key (ex: v1)
  let metaDataKey = getNewBindingAlias();

  // checking whether current binding key already exists in aliases data ( edit flow )
  if (allBindingKeys.includes(editBindingKey)) {
    metaDataKey = editBindingKey;
  }
  
  // creating aliases data for input
  const sourceValue =
    sourceParamValue === EMPTY_VAL || sourceParamValue === null
      ? null
      : (sourceParamValue.includes(",") || sourceParamValue.includes(";") || isNaN(sourceParamValue))
        ? sourceParamValue
        : parseFloat(sourceParamValue);

  const aliasesData = {
    sourceNodeId: parseInt(sourceNodeId),
    path: sourceParameterPath,
    sourceValue,
    origin: sourceParamterOrigin,
    sourceUnit: sourceParamUnitValue,
    valueType: targetParameterDetails?.value?.value_type,
    name: sourceParameterName
  };

  // create meta data value ex: [[v1]]
  const newMetaDataValue = {
    value: `[[${metaDataKey}]]`
  };

  // newMetaDataValue---> alias value ex: [[v1]]
  // metaDataKey---> alias key ex: [[v1]]
  // aliasesData-- > complete info regarding node and alias
  return { newMetaDataValue, metaDataKey, aliasesData };
};

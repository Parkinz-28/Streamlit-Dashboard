import { ADMINISTRATOR, STANDARD, ALIAS_START, EMPTY_VALUE, EMPTY_VAL, OBJECT, FORMULA_SPLITTING_SYMBOL, SUPER, MCT_TASKID } from "../constants";
import { orderSelectedObject } from "./arresterTableUtilities";

export function createEnum(values) {
  const enumObject = {};
  for (const val of values) {
    enumObject[val] = val;
  }
  return Object.freeze(enumObject);
}

export const evaluate = (leftValue, operator, rightValue) => {
  switch (operator) {
    case '+': return leftValue + rightValue;
    case '-': return leftValue - rightValue;
    case '*': return leftValue * rightValue;
    case '/': return leftValue / rightValue;
    default: return null;
  }
}

export const getRolesByTitleCase = (string) => {
  const splitStr = string.toLowerCase().split("_");
  for (let i = 0; i < splitStr.length; i++) {
    splitStr[i] = splitStr[i].charAt(0).toUpperCase() + splitStr[i].substring(1);
  }
  return splitStr.join(' ');
}

export const convertVectorToArray = (value) => {
  let array = value.split(';').map(item => {
    return item && item.split(',').map(i => { return (i.includes("i") || i.includes("Inf") || i.includes(ALIAS_START)) ? i.toString() : parseFloat(i) })
  }).filter(item => { return item });
  return array.length == 1 ? array[0] : array;
}

export const convertArrayToVector = (value) => {
  let str;
  if (Array.isArray(value[0])) {
    str = value.map(innerArr => innerArr.map(item => item === null ? EMPTY_VAL : item).join(',')).join(';');
  } else {
    str = value.map(item => item === null ? EMPTY_VAL : item).join(",");
  }
  return str;
}

export const displayArrayToVector = (value) => {
  let str = '';
  if (typeof value === 'string' || typeof value === 'number') {
    str = value
  }
  if (Array.isArray(value)) {
    switch (typeof value[0]) {
      case "string":
        str = value.join(",");
        break
      case "object":
        str = value.map(innerArr => innerArr.join(',')).join(';');
        break
      case "number":
        str = value.join(",");
        break
    }
  }
  return str;
}

export const checkVector = (item) => {
  if (item?.value && typeof item.value == 'object' && item?.value.length > 0) {
    return convertArrayToVector(item.value);
  } else {
    return item.value;
  }
}

export const convertVectorArrayToString = (value) => {
  if (Array.isArray(value)) {
    return convertArrayToVector(value);
  }
  return value;
}

export const hasAnEntry = (input) => {
  if (!input?.toString()) return false;
  return input?.toString()?.length > 0;
}

export const splitByChar = (input, splitChar) => {
  if ((EMPTY_VALUE+input)?.length > 0) {
    let inputRowStrings = input?.toString().split(splitChar);
    const lastValue = inputRowStrings[inputRowStrings.length - 1];
    if (!hasAnEntry(lastValue)) {
      inputRowStrings = inputRowStrings.slice(0, -1)
    }
    return inputRowStrings;
  }
}

export const checkForStringInArray = (value) => {
  if (value.includes(";")) {
    const subArray = value.split(";");
    return checkForStringIn2DArray(subArray);
  } else {
    return value.split(",").some((subContent) => isNaN(subContent));
  }
};

export const checkForStringIn2DArray = (value) => {
  let output = false;
   for(let i = 0; i < value.length; i++){
    if(checkForStringInArray(value[i])){
      output = true
      break;
    }
  }
  return output;
};

export const convert2DArrayToString = (input) => {
  return input?.map((subArray) => subArray.join(",")).join(";")
};

export const convertBindingValueToString = (resolvedValue) => {
  return resolvedValue?.toString().length > 0
  ? typeof resolvedValue === OBJECT &&
    resolvedValue?.some(Array.isArray)
    ? convert2DArrayToString(resolvedValue)
    : resolvedValue?.toString()
  : EMPTY_VAL;
}

export const handleOutputValues = (input) => {
  if (Array.isArray(input)){
    if(input.some(Array.isArray)){
      return convert2DArrayToString(input)
    } else {
      return input?.toString();
    }
  }
  else if (input === null)
    return EMPTY_VAL;
  else if(input === undefined)
    return EMPTY_VALUE;
  else
    return input;
};

export const getViewerRole = (roleData) => {
  const isViewerRole =  !roleData?.some(element=> element?.toLowerCase() === ADMINISTRATOR.toLowerCase() || element?.toLowerCase() === STANDARD.toLowerCase() || element?.toLowerCase() === SUPER.toLowerCase());
  return isViewerRole;
};

export const getFilteredParameters = (allOptions, selectedParameters) => {
  let selectedParams = selectedParameters?.slice(0, selectedParameters?.length -1);
  const selectedLabels = (selectedParams ?? []).map(
    (parameter) => parameter?.expressionName
  );
  return allOptions
    .filter((parameter) => !selectedLabels.includes(parameter?.label))
    .map((parameter, index) => {
      if(selectedParameters[selectedParameters?.length - 1]?.expressionName === null && index === 0) {
        return { ...parameter, selected: true };
      } else if (selectedParameters[selectedParameters?.length - 1]?.expressionName === parameter?.label) {
        return { ...parameter, selected: true };
      } else return { ...parameter, selected: false };
    });
};

export const checkMathemticalSymbols = (valueToCheck) => {
  const value = valueToCheck?.toString();
  return (
    value.includes(FORMULA_SPLITTING_SYMBOL.add) ||
    value.includes(FORMULA_SPLITTING_SYMBOL.subract) ||
    value.includes(FORMULA_SPLITTING_SYMBOL.divide) ||
    value.includes(FORMULA_SPLITTING_SYMBOL.comma) ||
    value.includes(FORMULA_SPLITTING_SYMBOL.square) ||
    value.includes(FORMULA_SPLITTING_SYMBOL.multiply) ||
    value.includes(FORMULA_SPLITTING_SYMBOL.openingCurlyBracket) ||
    value.includes(FORMULA_SPLITTING_SYMBOL.closingCurlyBracket)
  );
};

export const returnOptionsList = (variables) => {
  let output = [];
  variables.forEach((variable, index) => {
    if (variable?.name !== null && variable?.errors === null) {
      output.push({ id: index + 1, label: variable?.name });
    }
  });
  return output;
};

export const returnStringValue = (resolvedValue) => {
  return resolvedValue?.toString().length > 0
    ? typeof resolvedValue === OBJECT && !Array.isArray(resolvedValue)
      ? orderSelectedObject(resolvedValue)
      : typeof resolvedValue === OBJECT && resolvedValue?.some(Array.isArray)
      ? convert2DArrayToString(resolvedValue)
      : resolvedValue?.toString()
    : EMPTY_VALUE;
};

export const getSourceParameterDetails = (data, selectedTaskDetails, valueType) => {
  const displayNameVal = (d) => d.unique_display_name ? d.unique_display_name : d.disp_name;
  return data.sort((a, b) => {
    // Sort by input or output type first
    if (a?.origin !== b?.origin) {
      return a?.origin.localeCompare(b?.origin);
    }
    // Sort by group order second
    if (a?.group_order !== b?.group_order) {
      return a?.group_order - b?.group_order;
    }
    //Sort by param order third
    if (a?.param_order !== a?.param_order) {
      return a?.param_order - b?.param_order;
    }
    // Lastly sort by param key to handle cases such as rooms where
    // input or output type, group order and param order are same
    return a?.param_key.localeCompare(b?.param_key);
  }).map((d, index) => {
    const displayName = displayNameVal(d);
    const bidningStrValue = convertBindingValueToString(d.value);
    return {
      label:
        selectedTaskDetails?.taskId === MCT_TASKID
          ? `${displayName} (${bidningStrValue} ${
              d.guiunit ? d.guiunit : ""
            })`
          : `${displayName} (${
              d.value?.toString().length > 0
                ? typeof d.value === OBJECT && !Array.isArray(d.value)
                  ? JSON.stringify(d.value)
                  : d.value
                : EMPTY_VAL
            } ${d.guiunit ? d.guiunit : ""})`,
      value: `${displayName} (${
        typeof d.value === OBJECT && !Array.isArray(d.value)
          ? JSON.stringify(d.value)
          : bidningStrValue
      } ${d.guiunit ? d.guiunit : ""})`,
      value_type: d.value_type,
      selected: false,
      disabled: d.value_type !== valueType,
      type: d.origin,
      index: index,
      path: d.param_key,
    };
  });
};
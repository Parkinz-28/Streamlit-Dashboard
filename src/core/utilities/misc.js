import { EMPTY_VALUE, EMPTY_VAL, OBJECT, FORMULA_SPLITTING_SYMBOL, TSEMODEL_KEYS, INTEGRATOR, FORMULA } from "../constants";
import { orderSelectedObject } from "./arresterTableUtilities";
import { appRoles } from "@core/enums";
import { hasBinding } from "./metaDataUtilities";
import { getAliasesData } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";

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
  // Remove trailing semicolon if there are no rows following it
  if (value.endsWith(';')) {
    value = value.slice(0, -1);
  }
  let array = value.split(';').map(item => {
    return item?.split(',').map(i => { return (i.includes("i") || i.includes("Inf") || hasBinding(i)) ? i.toString() : parseFloat(i) })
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
  if (resolvedValue?.toString().length === 0 || resolvedValue === null) return EMPTY_VAL;
  if (Array.isArray(resolvedValue)) {
    return resolvedValue.some(Array.isArray)
      ? convert2DArrayToString(resolvedValue)
      : resolvedValue?.toString();
  }
  if (typeof resolvedValue === OBJECT) return resolvedValue;
  return resolvedValue?.toString();
};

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
  return  roleData?.includes(appRoles.Restricted) && roleData?.length == 1;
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
    /*
    Since parameters can have same group_order and param_order when they are part of different
    rooms in Req study, sorting of room parameter need to be handled in a special way. This special way will be needed
    until we define a concept of sub_group_order to differentiate between parameters of different rooms in the data model.
    */
    if (a?.param_path.includes(TSEMODEL_KEYS.ROOM_HALL) && b?.param_path.includes(TSEMODEL_KEYS.ROOM_HALL)) {
      return a?.param_path.localeCompare(b?.param_path);
    } else return 0;
  }).map((d, index) => {
    const displayName = displayNameVal(d);
    const bidningStrValue = convertBindingValueToString(d.value);
    return {
      label:
           `${displayName} (${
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

export const downloadSasUrl = (res, e) => {
  const sasUrl = res;
  const link = document.createElement("a");
  link.href = sasUrl;
  link.download = "";

  //appending link to currentTarget and downloading
  if (e) {
    e.target.appendChild(link);
    link.click();
    e.target.removeChild(link);
  } else {
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

export const sourceNodeDetails = (item, nodes, inputMetaDataDetails) => {
  const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
  const result = nodes?.find((data) => {
    return data?.id == aliaseData?.sourceNodeId;
  });
  return result;
};

export const boundedPathValue = (item, nodes, inputMetaDataDetails) => {
  const result = sourceNodeDetails(item, nodes, inputMetaDataDetails);
  const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
  const value = convertBindingValueToString(aliaseData?.sourceValue);
  if(aliaseData?.origin === INTEGRATOR[0]) {
    if(aliaseData?.sourcePath) {
      return `${result?.data?.label}.${aliaseData?.sourcePath}(${value} ${aliaseData?.sourceValue === null ? "" : aliaseData?.sourceUnit})`
    } else {
      return `${result?.data?.label}.${aliaseData?.name}(${value} ${aliaseData?.sourceValue === null ? "" : aliaseData?.sourceUnit})`
    }
  } else {
    return `${result?.data?.label}.${(aliaseData?.name)?aliaseData?.name:aliaseData?.path}(${value} ${aliaseData?.sourceValue === null ? "" : aliaseData?.sourceUnit})`
  } 
};

export const convertToBoolean = (value) => {
  if (value === "true") {
    return true;
  } else if (value === "false") {
    return false;
  }
  return value;
}

export const consolidateAliasData = (data) => {
  return Object.entries(data).reduce(
    (prev, curr) => ({
      ...prev,
      [curr[0]]:
        curr[1]?.sourceValue === EMPTY_VALUE || curr[1]?.sourceValue === EMPTY_VAL
          ? EMPTY_VAL
          : curr[1]?.sourceValue,
    }),
    {}
  );
};

export const consolidateVariableData = (data) => {
  return data.reduce(
    (prev, curr) => ({
      ...prev,
      [curr?.name]: curr?.value,
    }),
    {}
  );
}

export const consolidateExpressionData = (data) => {
  return Object.entries(data).reduce((prev, curr) => {
    if (FORMULA in curr[1] && curr[1]?.formula !== null) {
      return { ...prev, [curr[0]]: curr[1] };
    } else return { ...prev };
  }, {});
};
import { getValidationRuleErrors } from "@core/utilities/dataModelUtilities";
import { convertBindingValueToString, convertVectorToArray } from "@core/utilities/misc";
import { NULL_BINDING, EMPTY_VAL, EMPTY_VALUE, OBJECT, FLOAT, STRING, COMPLEX } from "@core/constants";
import { extractAliasName, hasBinding } from "@core/utilities/metaDataUtilities";

export const handleErrors = (isVectorValidationRequired, value, param, hasBinding, bindingValue, additionalConfData) => {
  let validatableObj;
  if (hasBinding) {
    let value = convertBindingValueToString(bindingValue);
    validatableObj = {
      value,
      validation_rules: param.validation_rules,
      value_type: param.value_type,
      ui_type: "Textbox",
      isBinding: true
    };
  } else {
    validatableObj = {
      value,
      validation_rules: param.validation_rules,
      value_type: param.value_type,
      ui_type: "Textbox",
    };
  }
  if (param.InputParameterDimensionType){ validatableObj.InputParameterDimensionType = param.InputParameterDimensionType;}
  let selectedNode = {additional_configuration: additionalConfData}
  let errors = getValidationRuleErrors(selectedNode, validatableObj, isVectorValidationRequired, true);
  if (errors?.length) {
    return errors;
  }
};

export const updateErrorsWhileDeletion = (data) => {
  let hasAnyError = false;
  Object.entries(data).forEach((element) => {
    const [key, value] = element;
    if (value?.errors && value?.errors.length > 0) {
      hasAnyError = true;
    }
  });
  return hasAnyError;
};

export const returnAliasesData = (aliasesList) => {
  return Object.entries(aliasesList ?? []).reduce(
    (prev, curr) => ({
      ...prev,
      [curr[0]]:
        curr[1]?.sourceValue === EMPTY_VALUE ||
          curr[1]?.sourceValue === EMPTY_VAL
          ? EMPTY_VAL
          : curr[1]?.sourceValue,
    }),
    {}
  );
};

export const returnVariablesData = (variablesList) => {
  return (variablesList ?? []).reduce((prev, curr) => {
    if (curr?.name !== null) {
      return {
        ...prev,
        [curr?.name]: curr?.value,
      };
    } else return { ...prev };
  }, {});
};

export const returnExpressionData = (expressionList) => {
  return (expressionList ?? []).reduce(
    (prev, curr) => ({
      ...prev,
      [curr?.expressionName]: {
        formula: curr?.expressionFormula,
      },
    }),
    {}
  );
};

export const returnExpressionValue = (value) => {
  return value?.error === NULL_BINDING ? "null" : value?.value;
};

export const returnExpressionError = (value) => {
  if (value?.error === "" || value?.error === NULL_BINDING) return null;
  else return value?.error;
};

const getValueByPath = (model, path) => {
  return model.find(i => i.key === path)
}

export const clearInputForGatorTable = (
  obj,
  model,
  isVectorConversionRequired
) => {
  Object.entries(obj).forEach((item) => {
    const [key, value] = item;
    let currentParam = getValueByPath(model, value.param_id);
    if (
      (value?.value?.toString().includes(",") ||
        value?.value?.toString().includes(";")) &&
      (currentParam["value_type"] === FLOAT ||
        currentParam["value_type"] === COMPLEX)
    ) {
      if (
        typeof value.value === STRING &&
        isVectorConversionRequired &&
        !value.isBinding
      ) {
        value.value = convertVectorToArray(value?.value);
      }
    } else if (
      currentParam?.hasOwnProperty("value_type") &&
      currentParam["value_type"] === OBJECT
    ) {
      value.value =
        typeof value?.value === STRING
          ? JSON.parse(value?.value)
          : value?.value;
    } else if (
      currentParam?.hasOwnProperty("value_type") &&
      currentParam["value_type"] === FLOAT &&
      !value?.value?.toString().includes("Inf") &&
      !hasBinding(value?.value)
    ) {
      if (value?.value !== "" && value?.value !== undefined) {
        const convertedNumber = parseFloat(value?.value);
        value.value = isNaN(convertedNumber) ? value?.value : convertedNumber;
      }
    }
  });
  return obj;
};

const checkKeyIsPresent = (keysToCheck, key) => {
  return keysToCheck.includes(key)
}

const matchKeys = (keysToUpdate, gatorValues) => {
  let newObj = {};
  keysToUpdate.forEach(key => {
    if (gatorValues.hasOwnProperty(key)) {
      newObj[key] = gatorValues[key];
    }
  });
  return newObj;
}


export const getUpdatedAliases = (gatorValues, keysToUpdate, aliasesList) => {
  const matchedObject = matchKeys(keysToUpdate, gatorValues);
  if (Object.keys(matchedObject).length) {
    const data = {...aliasesList};
    for (const key in matchedObject){
      if(matchedObject[key]["isBinding"] && hasBinding(matchedObject[key]["value"])){
        const aliasKey = extractAliasName(matchedObject[key]["value"]);
        delete data[aliasKey];
      }
    }
    return data;
  }
  else { return aliasesList }
}
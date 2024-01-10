import { getValidationRuleErrors } from "@core/utilities/dataModelUtilities";
import { convertBindingValueToString } from "@core/utilities/misc";
import { NULL_BINDING, EMPTY_VAL, EMPTY_VALUE } from "@core/constants";

export const handleErrors = (isVectorValidationRequired, value, param, hasBinding, bindingValue) => {
  let validatableObj;
  if (hasBinding) {
    let value = convertBindingValueToString(bindingValue);
    validatableObj = {
      value,
      validation_rules: param.validation_rules,
      value_type: param.value_type,
      ui_type: "Textbox",
    };
  } else {
    validatableObj = {
      value,
      validation_rules: param.validation_rules,
      value_type: param.value_type,
      ui_type: "Textbox",
    };
  }
  let errors = getValidationRuleErrors(validatableObj, isVectorValidationRequired, false);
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
    if (curr?.variableName !== null) {
      return {
        ...prev,
        [curr?.variableName]: curr?.variableValue,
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

import {
  DUPLICATES_NOT_ALLOWED,
  ENTER_VARIABLE_NAME,
  PARAMETER,
  INVALID_CHARACTERS,
  INVALID_SYNTAX,
  INVALID_VARIABLE_NAME,
  MISSING_VARIABLE,
  REACHED_MAX_NAME_LENGTH,
  SQUARE_BRACKET_END,
  SQUARE_BRACKET_START,
  TILDE,
  SIPL,
  LIPL,
  GROUP,
  MAX_KEYWORD,
  MIN_KEYWORD,
  SQRT_KEYWORD,
} from "@core/constants";
import {
  expressionSpecialCharacterRegex,
  expressionSplitRegex,
  specialCharacterRegex,
} from "./regex";

export const validateVariableName = (val, index, formulaVariables, suggestedVariables, masterVariables) => {
  const checkVariableNames = [...formulaVariables];
  checkVariableNames.splice(index, 1);
  const variableNames = checkVariableNames.map((e) => e.name || (e?.variableName ?? ""));
  const invalidCharacterCheck =
  val?.includes(" ") || /[0-9]/.test(val.charAt(0));
  const isValidVariable = (val) => {
    if (suggestedVariables.find(v=>v === val)) {
      return true;
    }
    if (masterVariables.includes(val)) {
      return false;
    }
    return true;
  }
  const noStringCheck = val?.toString()?.trim().length === 0;
  const specialCharacterCheck = !!val?.match(specialCharacterRegex);
  const checkSymbols = val.includes(SQUARE_BRACKET_START) || val.includes(SQUARE_BRACKET_END) || val.includes("\\") || val.includes(TILDE);
  const maxCharCheck = val?.length > 30;
  
  switch (true) {
    case noStringCheck:
      return ENTER_VARIABLE_NAME;
    case invalidCharacterCheck:
      return INVALID_CHARACTERS;
    case specialCharacterCheck:
      return INVALID_CHARACTERS;
    case checkSymbols:
      return INVALID_CHARACTERS;
    case maxCharCheck:
      return REACHED_MAX_NAME_LENGTH;
    case variableNames.includes(val.trim()):
      return DUPLICATES_NOT_ALLOWED;
    case !isValidVariable(val.trim()):
      return INVALID_VARIABLE_NAME
    default:
      return ""
  }
};

const checkExpressionName = (name, formulaVariables) => {
  let variableNames = formulaVariables.map((e) => e.name);
  let updatedName = name
    .replace(expressionSplitRegex, ".")
    .split(".")
    .filter(
      (e) =>
        e.trim().toLowerCase() !== MAX_KEYWORD &&
        e.trim().toLowerCase() !== MIN_KEYWORD &&
        e !== "" &&
        e.trim().toLowerCase() !== SQRT_KEYWORD
    );
  for (let i = 0; i < updatedName.length; i++) {
    if (!variableNames.includes(updatedName[i].trim())) {
      return true;
    }
  }
  return false;
};

export const validateExpressionName = (name, formulaVariables) => {
  const verifyExpressionName = checkExpressionName(name, formulaVariables);
  if (name.includes(" ")) {
    return INVALID_SYNTAX;
  } else if (!!name.match(expressionSpecialCharacterRegex)) {
    return INVALID_SYNTAX;
  } else if (
    name.includes(SQUARE_BRACKET_START) ||
    name.includes(SQUARE_BRACKET_END) ||
    name.includes("\\") ||
    name.includes(TILDE)
  ) {
    return INVALID_SYNTAX;
  } else if (verifyExpressionName) {
    return MISSING_VARIABLE;
  } else {
    return null;
  }
};

export const updateFormulaValues = (newModelData, formulaExpressions) => {
  if (newModelData) {
    Object.values(newModelData).forEach((item) => {
      if (item?.type === PARAMETER) {
        if (item?.value) {
          if (item?.value?.isFormulaGenerated === true) {
            item.value.value = "";
            item.value.isVectorGenerated = false;
            item.value.isBinding = false;
            item.value.isFormulaGenerated = false;
          }
        }
        if (
          (item?.displayName === SIPL || item?.displayName === LIPL) &&
          formulaExpressions[item.displayName]?.formula !== null
        ) {
          item.value.isFormulaGenerated = true;
          item.value.value = formulaExpressions[item.displayName].formula;
        }
      }
      if (item?.type === GROUP) {
        updateFormulaValues(item.nodes, formulaExpressions);
      }
    });
  }
  return newModelData;
};

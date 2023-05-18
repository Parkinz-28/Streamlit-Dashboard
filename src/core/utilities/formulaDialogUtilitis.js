import { DUPLICATES_NOT_ALLOWED, ENTER_VARIABLE_NAME, INVALID_CHARACTERS, REACHED_MAX_NAME_LENGTH, SQUARE_BRACKET_END, SQUARE_BRACKET_START, TILDE } from "core/constants";

export const validateVariableName = (val, index, formulaVariables) => {
    let checkVariableNames = [...formulaVariables]
    checkVariableNames.splice(index, 1)
    let variableNames = checkVariableNames.map((e) => e.name)
    let invalidCharacterCheck = val.charAt(0) === " " || val.includes(" ") || /[0-9]/.test(val.charAt(0));
    if (val?.toString()?.trim().length === 0) {
      return ENTER_VARIABLE_NAME
    } else if (invalidCharacterCheck) {
      return INVALID_CHARACTERS
    } else if (!!val.match(/[(){}".,:;!?'`@#$%^&*+=|></-]/)) {
      return INVALID_CHARACTERS
    } else if (val.includes(SQUARE_BRACKET_START) || val.includes(SQUARE_BRACKET_END) || val.includes("\\") || val.includes(TILDE)) {
      return INVALID_CHARACTERS
    } else if (val.length > 30) {
      return REACHED_MAX_NAME_LENGTH
    } else if (variableNames.includes(val.trim())) {
      return DUPLICATES_NOT_ALLOWED
    } else {
      return ""
    }
  }
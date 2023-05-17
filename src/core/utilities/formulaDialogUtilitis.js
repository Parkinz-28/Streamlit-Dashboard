
export const validateVariableName = (val, index, formulaVariables) => {
    let checkVariableNames = [...formulaVariables]
    checkVariableNames.splice(index, 1)
    let variableNames = checkVariableNames.map((e) => e.name)
    let invalidCharacterCheck = val.charAt(0) === " " || val.includes(" ") || /\d/.test(val.charAt(0));
    if (val?.toString()?.trim().length === 0) {
      return "Enter Variable Name"
    } else if (invalidCharacterCheck) {
      return "Invalid characters"
    } else if (!!val.match(/[(){}".,:;!?'`@#$%^&*+=|></-]/)) {
      return "Invalid characters"
    } else if (val.includes("[") || val.includes("]") || val.includes("\\")) {
      return "Invalid characters"
    } else if (val.length > 30) {
      return "Variable name must be 1 and 30 characters long"
    } else if (variableNames.includes(val.trim())) {
      return "Duplicates variable names are not allowed"
    } else {
      return ""
    }
  }
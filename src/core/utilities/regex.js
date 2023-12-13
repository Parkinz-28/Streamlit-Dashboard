export const NumberRegex = new RegExp(/[1-9][0-9]*/); 
export const specialCharacterRegex = new RegExp(
  /[(){}".,:;!?'`@#$%^&*+=|></-]/
);
export const expressionSplitRegex = new RegExp(/[+-/^()*,]/g);
export const expressionSpecialCharacterRegex = new RegExp(
  /[{}".:;!?'`@#$%&=|><]/
);
export const RemoveDOMElement = new RegExp(/(<([^>]+)>)/gi); // NOSONAR
export const RemoveMetaChar = new RegExp(/[^\w\s]/gi);
export const floatRegex = /^-?\d*\.?\d+$/;
export const stringSplitRegex = new RegExp(/([^\w\s])/);
export const CommaSeparated = new RegExp(/,/g);
export const SemicolonSeparated = new RegExp(/;/g);
export const EscapedCharachter = new RegExp(/\r?\n?/g);
export const RemoveValueUnitFromParameter = new RegExp(/\([^)]*(\w*\d+\w*|null|\d+(\.\d+)?)[^)]*\)*/g);
export const AlphaSpecialChar = new RegExp(/^[A-Za-z!@#$%^&*()_+=[\]{};:'"\\|,<>/?`~-]+$/);
export const ComplexNumber = new RegExp(/^(?:-?\d+(?:\.\d+)?[+\-*/()]?i?[ ]?(?:[+\-*/()]?[-]?\d+(?:\.\d+)?i?)?(?:, ?-?\d+(?:\.\d+)?[+\-*/()]?i?[ ]?(?:[+\-*/()]?[-]?\d+(?:\.\d+)?i?)?)*)$/);
export const NumberwithSeparator = new RegExp(/^-?0*\d{0,3}(,\d{3})*(?:\.\d+)?(?:[,;]-?0*\d{0,3}(,\d{3})*(?:\.\d+)?)*[;,]?$/);
export const REPLACEBACKSLASH = new RegExp(/\\/g);
export const COMPLEXNUMBERREGEX = new RegExp(/^([-+]?\d*\.?\d+(?:[e][-+]?\d+)?)\s*([-+])\s*(\d*\.?\d+(?:[e][-+]?\d+)?)i$/);
export const ExponentialRegex = new RegExp(/[-+]?[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)/g);
export const AddSpace = new RegExp(/([a-z])([A-Z])/g);
export const alphanumericRegex = new RegExp(/[a-zA-Z0-9]+$/)
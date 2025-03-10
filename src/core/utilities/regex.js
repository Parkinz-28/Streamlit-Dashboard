export const NumberRegex = new RegExp(/[1-9][0-9]*/); // NOSONAR
export const specialCharacterRegex = new RegExp(
  /[(){}".,:;!?'`@#$%^&*+=|></-]/
); // NOSONAR
export const expressionSplitRegex = new RegExp(/[+-/^()*,]/g); // NOSONAR
export const expressionSpecialCharacterRegex = new RegExp(
  /[{}".:;!?'`@#$%&=|><]/
); // NOSONAR
export const RemoveDOMElement = new RegExp(/(<([^>]+)>)/gi); // NOSONAR
export const RemoveMetaChar = new RegExp(/[^\w\s]/gi); // NOSONAR
export const floatRegex = /^-?\d*\.?\d+$/; // NOSONAR
export const stringSplitRegex = new RegExp(/([^\w\s])/); // NOSONAR
export const CommaSeparated = new RegExp(/,/g); // NOSONAR
export const SemicolonSeparated = new RegExp(/;/g); // NOSONAR
export const EscapedCharachter = new RegExp(/\r?\n?/g); // NOSONAR
export const RemoveValueUnitFromParameter = new RegExp(/\([^)]*(\w*\d+\w*|null|\d+(\.\d+)?)[^)]*\)*/g); // NOSONAR
export const AlphaSpecialChar = new RegExp(/^[A-Za-z!@#$%^&*()_+=[\]{};:'"\\|,<>/?`~-]+$/); // NOSONAR
export const ComplexNumber = new RegExp(/^(?:-?\d+(?:\.\d+)?[+\-*/()]?i?[ ]?(?:[+\-*/()]?[-]?\d+(?:\.\d+)?i?)?(?:, ?-?\d+(?:\.\d+)?[+\-*/()]?i?[ ]?(?:[+\-*/()]?[-]?\d+(?:\.\d+)?i?)?)*)$/); // NOSONAR
export const NumberwithSeparator = new RegExp(/^-?0*\d{0,3}(,\d{3})*(?:\.\d+)?(?:[,;]-?0*\d{0,3}(,\d{3})*(?:\.\d+)?)*[;,]?$/); // NOSONAR
export const REPLACEBACKSLASH = new RegExp(/\\/g); // NOSONAR
export const COMPLEXNUMBERREGEX = new RegExp(/^([-+]?\d*\.?\d+(?:[e][-+]?\d+)?)\s*([-+])\s*(\d*\.?\d+(?:[e][-+]?\d+)?)i$/); // NOSONAR
export const ExponentialRegex = new RegExp(/[-+]?[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)$/g); // NOSONAR
export const AddSpace = new RegExp(/([a-z])([A-Z])/g); // NOSONAR
export const alphanumericRegex = new RegExp(/[a-zA-Z0-9]+$/); // NOSONAR
export const formulaSplitRegex = new RegExp(/[a-zA-Z0-9]+|[+-/^()*,]/g) //NOSONAR
export const onlyNumberRegex = new RegExp(/^(-?\d+(\.\d+)?)$/); //NOSONAR
export const REMOVE_MOD_SUFFIX = new RegExp(/^mod_/); //NOSONAR
export const AliasPatternRegex = new RegExp(/\[\[.*?\]\]/g); //NOSONAR
export const NoSpecialCharacterAndNumberStartRegex = new RegExp(/^[A-Za-z][A-Za-z0-9 ]*$/); //NOSONAR
export const VersionInputRegex = new RegExp(/^(?!0\d)\d\d{0,1}\.\d\d{0,1}\.\d\d{0,1}$/); //NOSONAR
export const Origin_ReplaceRegex = new RegExp(/^input\-|^output\-/); //NOSONAR
export const FileExtensionCheckRegex = new RegExp(/[^.]+$/); //NOSONAR
export const NonNumericRegex = new RegExp(/\D/g); //NOSONAR
export const WhiteSpaceRegex = new RegExp(/\s/g); //NOSONAR
export const floatNumberRegex = new RegExp(/(\d*\.\d+)/g); //NOSONAR
export const NumberRegex = new RegExp(/[1-9][0-9]*/);
export const specialCharacterRegex = new RegExp(
  /[(){}".,:;!?'`@#$%^&*+=|></-]/
);
export const expressionSplitRegex = new RegExp(/[+-/^()*,]/g);
export const expressionSpecialCharacterRegex = new RegExp(
  /[{}".:;!?'`@#$%&=|><]/
);
export const RemoveDOMElement = new RegExp(/(<([^>]+)>)/gi);
export const RemoveMetaChar = new RegExp(/[^\w\s]/gi);
export const floatRegex = /^-?\d*\.?\d+$/;
export const stringSplitRegex = new RegExp(/([^\w\s])/);
export const RemoveParenthesesAndInside = new RegExp(/ *\([^)]*\) */g);

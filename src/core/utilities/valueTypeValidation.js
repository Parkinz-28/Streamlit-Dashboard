import { VECTOR, FLOAT, COMPLEX, INVALID_VALUE, STRING } from "../constants";

function countChars(inputString, targetChar) {
  const charArray = inputString.split('');
  const targetArray = charArray.filter((char) => char === targetChar);
  return targetArray.length;
};

export function checkInputType(input) {
    // Check if the input is a vector
    const vectorRegex = /(^(-?\d+(\.\d+)?\s*,\s*)+-?\d+(\.\d+)?(;?\n*(-?\d+(\.\d+)?\s*,\s*)+-?\d+(\.\d+)?)*$)|(^(-?\d+(\.\d+)?\s*;\s*)+-?\d+(\.\d+)?)/;
    if (vectorRegex.test(input)) {
      return VECTOR;
    }
    
    // Check if the input is a number
  const numberRegex = /^(?!(-)?Infinity$)[+-]?\d+(\.\d+)?$/;
    if (!isNaN(input)) {
      if (numberRegex.test(input)) {
        return FLOAT;
      } else {
        return INVALID_VALUE;
      }
    }
    
    // Check if the input is a complex number
    if (/^[-+]?\d+(\.\d+)?[iI]$/.test(input)) {
      return COMPLEX;
    }
    
    // If none of the above conditions match, it must be a string
    return STRING;  

}
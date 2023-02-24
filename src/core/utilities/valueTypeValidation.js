import { VECTOR, STRING, FLOAT, COMPLEX, INVALID_VALUE } from "../constants";

function countChars(inputString, targetChar) {
  const charArray = inputString.split('');
  const targetArray = charArray.filter((char) => char === targetChar);
  return targetArray.length;
};

function containsSpecialChars(str) {
  const specialChars =
    /[`!@#$%^&*()_=\[\]{}'"\\|<>\/?~]/;
  return specialChars.test(str);
}

export function checkInputType(input) {
  if (containsSpecialChars(input)) {
    return INVALID_VALUE;
  }
  if ((/[;,]/.test(input))) {
    return VECTOR
  }
  if (/^([-+]?\d+(?:\.\d+)?)(?:[eE]([-+]?\d+))?([+-]\d+(?:\.\d+)?)|i/.test(input)) {
    const val = countChars(input, 'i');
    if (val === 1) {
      if (input.indexOf('i') + 1 === input.length) {
        return COMPLEX;
      }
      const operators = ["+", "-", "*", "/"];
      let ind = 0;
      for (let i = 0; i < input.length; i++) {
        const char = input[i];
        if (operators.includes(char)) {
          ind = i;
        }

      }
      if (ind + 1 === input.indexOf('i')) {
        return COMPLEX;
      }
    }
  }

  if (typeof input === 'string') {
    const conv = +input;
    if (!isNaN(conv)) {
      return FLOAT;
    } else if (/^[\d+*/()-]*$/.test(input)) {
      return INVALID_VALUE;
    }
    return STRING;
  }

}
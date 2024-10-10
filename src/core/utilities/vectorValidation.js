import { vectorType } from "../enums";
import { splitByChar } from './misc';

let totalRows = 0, totalColumns = 0;
const shouldExcludeScalars = (length,excludeScalars) =>{
  if(excludeScalars){
    return length > 1
  }
  return true
}
export function isVectorSizeValid(value,excludeScalars=true) {
  let temp = trimSpecialchars(value);
  let type = getVectorType(temp);
  switch (type) {
    case vectorType.ROWSCOLUMNS:
      if (isRowColumnSizeValid(value,excludeScalars)) {
        return true;
      }
      break;
    case vectorType.ONLYROWS:
      let currentRowLength = getLength(';', value);
      if (totalRows === 0) {
        totalRows = currentRowLength;
      } else if (shouldExcludeScalars(currentRowLength,excludeScalars) && checkRowSize(currentRowLength)) {
        return true;
      }
      break;
    case vectorType.ONLYCOLUMNS:
      let currentColLength = getLength(',', value);
      if (totalColumns === 0) {
        totalColumns = currentColLength;
      } else if (shouldExcludeScalars(currentColLength,excludeScalars) && checkColSize(currentColLength)) {
        return true
      }
      break;
  }

  return false;
}

export function getMaxRowsAndColumns() {
  let maxRows = totalRows;
  let maxColumns = totalColumns;
  if (totalRows > 0 || totalColumns > 0) {
    if (totalColumns === 0 && totalRows > 0) {
      maxColumns = 1;
    }
    if (totalRows === 0 && totalColumns > 0) {
      maxRows = 1;
    }
  }
  return { maxRows, maxColumns }
}

function isRowColumnSizeValid(input,excludeScalars) {
  let isError = false;
  let inputRowLength = getLength(';', input);
  if (totalRows === 0) {
    totalRows = inputRowLength;
  }
  if (shouldExcludeScalars(inputRowLength,excludeScalars) && checkRowSize(inputRowLength)) {
    isError = true;
  }
  splitByChar(input, ';').forEach((s) => {
    let inputColumnsLength = getLength(',', s);
    if (totalColumns === 0) {
      totalColumns = inputColumnsLength;
    }
    if (shouldExcludeScalars(inputColumnsLength,excludeScalars)  && checkColSize(inputColumnsLength)) {
      isError = true;
    }
  });
  return isError;
}

export function resetRowsandColumns() {
  totalColumns = 0;
  totalRows = 0;
}

const getLength = (splitter, comparewith) => {
  const result = splitByChar(comparewith, splitter)
  return result?.length || 0;
}
const checkRowSize = (currentRowLength) => {
  if (currentRowLength !== totalRows) {
    return true;
  }
}
const checkColSize = (currentColLength) => {
  if (currentColLength !== totalColumns) {
    return true;
  }
}


export const trimSpecialchars = (value) => {
  if (value && value.length > 0) {
    if (value[value.length - 1] === ';') {
      value = value.replace(/;$/, '');
    } else if (value[value.length - 1] === ',') {
      value = value.replace(/,$/, '');
    }
  }
  return value;
}

//Below function checks the type of vector value
export function getVectorType(input) {
  let result = vectorType.ONLYCOLUMNS;
  if (input[input.length - 1] === ';') {
    input = input.substring(0, input.length - 1);
  }
  if ((/,-?\d+(\.\d+)?;/.test(input)) || (/-?\d+(\.\d+)?;/.test(input)) //NOSONAR
    || (/[,](?:(?<real>\d+(?:(?:\.\d+)?(?:e[+\-]\d+)?)?)?(?:[+\-]))?(?<imaginary>\d+(?:(?:\.\d+)?(?:e[+\-]\d+)?)?)?[i][;]/.test(input))) { //NOSONAR
    return vectorType.ROWSCOLUMNS;
  }

  if (input?.toString().includes(',') &&
    ((/(^(-?\d+(\.\d+)?,)+-?\d+(\.\d+)?)$/.test(input)) //NOSONAR
      || (/(?:(?<real>\d+(?:(?:\.\d+)?(?:e[+\-]\d+)?)?)?(?:[+\-]))?(?<imaginary>\d+(?:(?:\.\d+)?(?:e[+\-]\d+)?)?)?[i][,]*/.test(input)))) { //NOSONAR
    return vectorType.ONLYCOLUMNS;
  }
  if (input?.toString().includes(';') && ((/(^(-?\d+(\.\d+)?\s*;\s*)+-?\d+(\.\d+)?)$/.test(input)) //NOSONAR
    || (/(?:(?<real>\d+(?:(?:\.\d+)?(?:e[+\-]\d+)?)?)?(?:[+\-]))?(?<imaginary>\d+(?:(?:\.\d+)?(?:e[+\-]\d+)?)?)?[i][;]*/.test(input)))) {  //NOSONAR
    return vectorType.ONLYROWS;
  }
  return result;
}

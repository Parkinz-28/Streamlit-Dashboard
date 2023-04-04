import { vectorType } from "../enums";
let totalRows = 0, totalColumns = 0;
export function isVectorSizeValid(value){
  if(!value) return false;
  let type = getVectorType(value);
  switch(type){
    case vectorType.ROWSCOLUMNS: 
      if(isRowColumnSizeValid(value)){
        return true;
      } 
    break;
    case vectorType.ONLYROWS:
        let currentRowLength =getLength(';',value);
        if(totalRows === 0){
          totalRows = currentRowLength;
        } else if(checkRowSize(currentRowLength)){
            return true;
        }
      break;
    case vectorType.ONLYCOLUMNS:
      let currentColLength = getLength(',',value);
        if (totalColumns === 0) {
          totalColumns = currentColLength;
        } else if(checkColSize(currentColLength)){
          return true
        }
        break;
  }
  
  return false;
}


function isRowColumnSizeValid (input){
  let isError = false;
  let inputRowLength= getLength(';',input);
  if(totalRows === 0){
    totalRows = inputRowLength;
  }
  if(checkRowSize(inputRowLength)){
    isError = true;
  }
  input.split(';').forEach((s) => {
   let inputColumnsLength= getLength(',',s);
      if(totalColumns === 0){
        totalColumns =inputColumnsLength;
      }
      if(checkColSize(inputColumnsLength)){
        isError = true;
      }
  });
  return isError;
}

export function resetRowsandColumns(){
  totalColumns = 0;
  totalRows=0;
}

const getLength =(splitter,comparewith)=>{
  if(comparewith) {
    if(typeof comparewith !== 'string'){ 
      return comparewith.length;
    }else{
      return comparewith.split(splitter).length;
    }
  }
}
const checkRowSize = (currentRowLength) => {
  if(currentRowLength !== totalRows) {
    return true;
  }
}
const checkColSize = (currentColLength) => {
  if(currentColLength !== totalColumns) {
    return true;
  }
}
 

export const trimSpecialchars = (value) => { 
  if(value[value.length -1 ] === ';'){
    value = value.replace(/;/g,'');
  }else if(value[value.length -1 ] === ','){
    value = value.replace(/,/g,'');
  }
  return value;
}

//Below function checks the type of vector value
export function getVectorType(input){
  let result;
    if((/,-?[0-9]*;/.test(input))){
      result = vectorType.ROWSCOLUMNS;    
    } 
    if((/(^(-?\d+(\.\d+)?\s*;\s*)+-?\d+(\.\d+)?)$/.test(input))){
      result = vectorType.ONLYROWS; 
    }
    if((/(^(-?\d+(\.\d+)?,)+-?\d+(\.\d+)?)$/.test(input))){
      result= vectorType.ONLYCOLUMNS;  
    } 
  return result;
}

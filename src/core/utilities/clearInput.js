import { convertVectorToArray } from "./misc";
import { ALIAS_START, FLOAT, COMPLEX, OBJECT } from "../constants";

// clean the Input json data before save draft
export const cleanInput = (obj, isVectorConversionRequired = false) => {
  Object.entries(obj).forEach(item => {
    const [key, value] = item;
    if (value['type'] === "Group") {
      delete value.nodes;
      delete value.path;
      delete value.isErrorMessages;
      cleanInput(value, isVectorConversionRequired);
    }
    else if (value['type'] === "Parameter") {
      delete value.props;
      delete value.path;
      delete value.isErrorMessages;
      cleanInput(value, isVectorConversionRequired);
    }
    else if (value['type'] === "Property" && !value['isBinding']) {
      if (value?.isFormulaGenerated === true) {
        return value.value; 
      } 
      if ((value?.value?.toString().includes(",") || value?.value?.toString().includes(";") || value?.value?.toString().includes(ALIAS_START)) && (value["value_type"] === FLOAT || value["value_type"] === COMPLEX)) {
        if (typeof value.value === 'string' && isVectorConversionRequired)
          value.value = convertVectorToArray(value.value);
        return value.value
      } else if (value["value_type"] === OBJECT) {
        return value.value = JSON.parse(JSON.stringify(value?.value));
      }
      else if (value["value_type"] === FLOAT && !value?.value?.toString().includes('Inf') && !value?.value?.toString().includes(ALIAS_START)) {
        if(value?.value !== '' && value?.value !== undefined) {
          const convertedNumber = parseFloat(value?.value);
          return value.value =  isNaN(convertedNumber) ? value?.value : convertedNumber;
        } else {
          return value?.value;
        }
      }
      else {
        return value.value;
      }
      delete value.nodes;
      delete value.path;
      delete value.isErrorMessages;
    }
    if (value['isBinding']) {
      delete value?.nodes;
      delete value?.['unit_conversion']?.['nodes'];
      delete value?.path;
      delete value?.isErrorMessages;
    }
  });
  return obj;
};
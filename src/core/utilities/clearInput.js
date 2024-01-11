import { convertVectorToArray } from "./misc";
import { ALIAS_START, FLOAT, COMPLEX, OBJECT, STRING, VALUE, MODEL_KEYS, EMPTY_VAL } from "../constants";
import { resolveAlias } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";

// clean the Input json data before save draft
export const cleanInput = (obj, isVectorConversionRequired = false, inputMetaDataAliases) => {
  Object.entries(obj).forEach(item => {
    const [key, value] = item;
    if (value['type'] === "Group") {
      delete value.nodes;
      delete value.path;
      delete value.errors;
      cleanInput(value, isVectorConversionRequired, inputMetaDataAliases);
    }
    else if (value['type'] === "Parameter") {
      delete value.props;
      delete value.path;
      !value?.[VALUE]?.[MODEL_KEYS.isBinding] && delete value?.errors;
      cleanInput(value, isVectorConversionRequired, inputMetaDataAliases);
    }
    else if (value['type'] === "Property" && !value['isBinding']) {
      if (value?.isFormulaGenerated === true) {
        return value.value; 
      } 
      if ((value?.value?.toString().includes(",") || value?.value?.toString().includes(";") ||value?.value?.toString().includes(ALIAS_START)) && (value["value_type"] === FLOAT || value["value_type"] === COMPLEX)) {
        if (typeof value.value === STRING && isVectorConversionRequired)
          value.value = convertVectorToArray(value?.value);
        return value.value
      } else if (value["value_type"] === OBJECT) {
        return value.value = typeof(value?.value) === STRING ?  JSON.parse(value?.value) : value?.value;
      }
      else if (value["value_type"] === FLOAT && !value?.value?.toString().includes('Inf') && !value?.value?.toString().includes(ALIAS_START)) {
        if(value?.value !== '' && value?.value !== undefined) {
          const convertedNumber = parseFloat(value?.value);
          return value.value =  isNaN(convertedNumber) ? value?.value : convertedNumber;
        } else {
          return value.value === "" ? value.value = null : value.value;
        }
      }
      else {
        return value.value;
      }
    }
    if (value?.[VALUE]?.['isBinding'] && resolveAlias(value?.value?.value, inputMetaDataAliases, true) !==  EMPTY_VAL) {
      delete value?.nodes;
      delete value?.['unit_conversion']?.['nodes'];
      delete value?.path;
      delete value?.errors;
    }
  });
  return obj;
};

export const clearInputFlatJson = (obj) => {
  const newObj = {};
 for (const key in obj){
  if(obj.hasOwnProperty(key) && obj[key].hasOwnProperty("value") && obj[key].value !== ""){
    newObj[key] = {...obj[key], value: parseFloat(obj[key].value)}
  }
  else {
    newObj[key] = obj[key];
  }
 }
 return newObj;
} 
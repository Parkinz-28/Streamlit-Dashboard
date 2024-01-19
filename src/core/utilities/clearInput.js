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

const getValueByPath = (model, path) => {
  return path?.split('.')
  .reduce((acc,key) => (acc?.[key] !== undefined) ? acc[key] : undefined, model)
}

export const clearInputFlatJson = (obj, model, isVectorConversionRequired) => {
  Object.entries(obj).forEach(item => {
    const [key, value] = item;
    let currentParam = getValueByPath(model, value.path);
    if ((value?.value?.toString().includes(",") || value?.value?.toString().includes(";")) && (currentParam?.value["value_type"] === FLOAT || currentParam?.value["value_type"] === COMPLEX)) {
      if (typeof value.value === STRING && isVectorConversionRequired && !value.isBinding){
        value.value = convertVectorToArray(value?.value);
      }
    } else if (currentParam.hasOwnProperty("value") && currentParam?.value["value_type"] === OBJECT) {
       value.value = typeof(value?.value) === STRING ?  JSON.parse(value?.value) : value?.value;
    }
    else if (currentParam.hasOwnProperty("value") && currentParam?.value["value_type"] === FLOAT && !value?.value?.toString().includes('Inf') && !value?.value?.toString().includes(ALIAS_START)) {
      if(value?.value !== '' && value?.value !== undefined) {
        const convertedNumber = parseFloat(value?.value);
        value.value =  isNaN(convertedNumber) ? value?.value : convertedNumber;
      }
    }
    else if(value.hasOwnProperty("tolPctMax") && value.hasOwnProperty("tolPctMin")){
        value.tolPctMax = parseFloat(value.tolPctMax);
        value.tolPctMin = parseFloat(value.tolPctMin);
    }
    else {
      return value.value;
    }
    });
  return obj;
}
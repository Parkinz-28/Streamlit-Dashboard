import { convertVectorToArray } from "./misc";
import { ALIAS_START, FLOAT, COMPLEX, OBJECT, STRING, VALUE, MODEL_KEYS, EMPTY_VAL, ALIAS_END, DEFAULTVECTORTABNAME, DROPDOWN, INF, EMPTY_VALUE, CHECKBOX, NUMBER } from "../constants";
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

export const clearInputFlatJson = (obj, model, metaData,  isVectorConversionRequired = true) => {
  let edgesRemovalArray = [];
  Object.entries(obj).forEach((item) => {
    const [key, value] = item;
    let currentParam = getValueByPath(model, value.path);
    currentParam && currentParam !== undefined && Object.entries(currentParam).forEach(([objectKeys, objectValues]) => {
      if (
        typeof objectValues === OBJECT &&
        MODEL_KEYS.isEnabled in objectValues &&
        !objectValues?.isEnabled &&
        objectValues?.ui_type !== DROPDOWN && 
        objectValues?.ui_type !== CHECKBOX
      ) {
        if (value?.isBinding && !value?.isVectorGenerated) {
          const aliasKey = value?.value?.toString()?.replace(ALIAS_START, "").replace(ALIAS_END, "");
          edgesRemovalArray?.push(metaData?.aliases?.[aliasKey]?.sourceNodeId);
          delete metaData?.aliases?.[aliasKey];
        }
        if (value?.isVectorGenerated) {
          const parameterObject = Object.values(metaData?.vectorGeneratorSource?.[DEFAULTVECTORTABNAME]).find((parameter) => parameter?.parameter === key);
          parameterObject?.values?.forEach((vecValue) => {
            if(vecValue?.toString().startsWith(ALIAS_START)){
              const aliasKey = vecValue?.toString()?.replace(ALIAS_START, "").replace(ALIAS_END, "");
              edgesRemovalArray?.push(metaData?.aliases?.[aliasKey]?.sourceNodeId);
              delete metaData?.aliases?.[aliasKey];
            }
          })
        }
        value[objectKeys] = null;
        delete value?.isBinding;
        delete value?.isVectorGenerated;
        delete value?.isFormulaGenerated;
      } else if (objectKeys === "value") {
        if (
          (value?.value?.toString().includes(",") ||
            value?.value?.toString().includes(";")) &&
          (currentParam?.value?.[MODEL_KEYS.ValueType] === FLOAT ||
            currentParam?.value?.[MODEL_KEYS.ValueType] === COMPLEX)
        ) {
          if (typeof value.value === STRING && isVectorConversionRequired && !value.isBinding) {
            value.value = convertVectorToArray(value?.value);
          }
        } else if (currentParam?.value?.[MODEL_KEYS.ValueType] === OBJECT) {
          value.value = typeof value?.value === STRING ? JSON.parse(value?.value) : value?.value;
        } else if (currentParam?.value?.[MODEL_KEYS.ValueType] === FLOAT && !value?.value?.toString().includes(INF) && !value?.value?.toString().includes(ALIAS_START)) {
          if (value?.value !== EMPTY_VALUE && value?.value !== undefined) {
            const convertedNumber = parseFloat(value?.value);
            value.value = isNaN(convertedNumber) ? value?.value : convertedNumber;
          }
        }else if (currentParam?.value?.[MODEL_KEYS.ValueType] === STRING && typeof value?.value === NUMBER) {
          value.value = value?.value?.toString();
        }
      } else if (objectKeys === MODEL_KEYS.TolPctMax) {
        value.tolPctMax = parseFloat(value.tolPctMax);
      } else if (objectKeys === MODEL_KEYS.TolPctMin) {
        value.tolPctMin = parseFloat(value.tolPctMin);
      }
    });
  });
  return {clearedInput: obj, edgesRemovalArray: edgesRemovalArray, metaData: metaData};
};
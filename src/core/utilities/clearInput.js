import { convertVectorToArray } from "./misc";
import { FLOAT, COMPLEX, OBJECT, STRING, VALUE, MODEL_KEYS, EMPTY_VAL, DEFAULTVECTORTABNAME, DROPDOWN, INF, EMPTY_VALUE, CHECKBOX, NUMBER } from "../constants";
import { extractAliasName, hasBinding } from "./metaDataUtilities";
import metaDataService from "./metaDataService";

// clean the Input json data before save draft
export const cleanInput = (obj, isVectorConversionRequired = false, inputMetaData) => {
  const { resolve } = metaDataService(inputMetaData);
  Object.entries(obj).forEach(item => {
    const [key, value] = item;
    if (value['type'] === "Group") {
      delete value.nodes;
      delete value.path;
      delete value.errors;
      cleanInput(value, isVectorConversionRequired, inputMetaData);
    }
    else if (value['type'] === "Parameter") {
      delete value.props;
      delete value.path;
      !value?.[VALUE]?.[MODEL_KEYS.isBinding] && delete value?.errors;
      cleanInput(value, isVectorConversionRequired, inputMetaData);
    }
    else if (value['type'] === "Property" && !value['isBinding']) {
      if (value?.isFormulaGenerated === true) {
        return value.value; 
      } 
      if ((value?.value?.toString().includes(",") || value?.value?.toString().includes(";") || hasBinding(value?.value)) && (value["value_type"] === FLOAT || value["value_type"] === COMPLEX)) {
        if (typeof value.value === STRING && isVectorConversionRequired)
          value.value = convertVectorToArray(value?.value);
        return value.value
      } else if (value["value_type"] === OBJECT) {
        return value.value = typeof(value?.value) === STRING ?  JSON.parse(value?.value) : value?.value;
      }
      else if (value["value_type"] === FLOAT && !value?.value?.toString().includes('Inf') && !hasBinding(value?.value)) {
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
    if (value?.[VALUE]?.['isBinding'] && resolve(value?.value?.value, {addNullIfNoValue:true}) !==  EMPTY_VAL) {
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
  Object.entries(obj).forEach((item) => {
    const [key, value] = item;
    let currentParam = getValueByPath(model, value.path);
    currentParam && currentParam !== undefined && Object.entries(currentParam).forEach(([objectKeys, objectValues]) => {
      if (
        typeof objectValues === OBJECT &&
        MODEL_KEYS.isEnabled in objectValues &&
        !objectValues?.isEnabled &&
        objectValues?.ui_type !== DROPDOWN && 
        objectValues?.ui_type !== CHECKBOX && (!objectValues?.uneditableBinding || objectValues?.uneditableBinding === undefined) 
        //This cleanup is removing the alias for Valve params IC2 ref and Angle IC2 ref, since they are disabled conditionally. But if the source value changes and we try to recalculate,since the alias were cleaned we are stuck with a blank text box.
        //Assuming we keep uneditableBinding only for dynamic nodes like Valve/Index/MMnT, skipping this cleanup. If uneditableBinding is not 
        // available the 'objectValues?.uneditableBinding === undefined' check will become true and make this condition run for other nodes. Now we retain the alias for Dynamic nodes in case it is disabled conditionally.
      ) {
        if (value?.isBinding && !value?.isVectorGenerated) {
          const aliasKey = extractAliasName(value?.value);
          delete metaData?.aliases?.[aliasKey];
        }
        if (value?.isVectorGenerated) {
          const parameterObject = Object.values(metaData?.vectorGeneratorSource?.[DEFAULTVECTORTABNAME]).find((parameter) => parameter?.parameter === key);
          parameterObject?.values?.forEach((vecValue) => {
            if(hasBinding(vecValue)){
              const aliasKey = extractAliasName(vecValue);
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
        } else if (currentParam?.value?.[MODEL_KEYS.ValueType] === FLOAT && !value?.value?.toString().includes(INF) && !hasBinding(value?.value)) {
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
  return {clearedInput: obj, metaData: metaData};
};
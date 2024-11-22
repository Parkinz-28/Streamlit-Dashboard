import { BOOLEAN, FLOAT, TEXTBOX, INVALID_NUMBER, VECTOR_VALUE_UNIQUE, INVALID_INPUT, PARAMETER, GROUP, DEFAULTVECTORTABNAME, ALIAS_START, ALIAS_END, EMPTY_VAL, STRING, OBJECT } from "@core/constants";

export const isSourceNodeAvailable = (sourceNodeId, NodeObj) => {
  const result = NodeObj?.find((data) => {
      return data?.id == sourceNodeId;
  });
  if (result === undefined) {
      return true;
  } else {
      return false;
  }
};

export const checkEnabledOptions = (lastParameterValues) => {
  const resultCount = lastParameterValues?.filter((param) => param.disabled === false);
  if (resultCount && resultCount?.length > 1) {
    return true;
  } else {
    return false;
  }
}

export const getFilteredParameters = (taskParameters, existingParameters) => {
  const Names = Object.keys(existingParameters);
  const lastParameter = Names[Names.length - 1];
  return getNewParameters(taskParameters, existingParameters, lastParameter);
}

export const getNewParameters = (taskParam, existingParameters, lastParameter = null) => {
  const Names = Object.keys(existingParameters);
  let taskParameters = sortParameterValues(taskParam);
  return taskParameters 
  .filter(parameter => parameter.type !== BOOLEAN && parameter.type !== STRING)
  .filter(parameter => (!Names.includes(parameter.name) || lastParameter === parameter.name))
    .map((parameter) => {
      return { id: parameter.name, label: parameter.name, selected: lastParameter === parameter.name, disabled: !parameter.isEnabled }
    })
}

export const getAllParametersNames = (modelData, type) => {
  let parametersNames = [];
  parametersNames = getParametsList(modelData);
  if (type == 'Name') {
    return parametersNames.map(item => {
      return item;
    })
  } else {
    return parametersNames;
  }

}

export const getParametsList = (modelData) => {
  let getParametersNames = [];
  if (modelData) {
    Object.values(modelData).forEach((item) => {
      if (item.type === PARAMETER) {
        if ((item.value?.ui_type === TEXTBOX))
          getParametersNames.push({
            name: item.displayName,
            type: item.value?.value_type,
            isEnabled: item.value?.isEnabled
          });
      }
      if (item.type === GROUP) {
        const groupParams = getParametsList(item);
        getParametersNames.push(...groupParams)
      }
    })
  }
  return getParametersNames;
}

function cartesian(...args) {
  let r = [], max = args.length - 1;
  function helper(arr, i) {
    for (let j = 0, l = args[i]?.length; j < l; j++) {
      let a = arr.slice(0); // clone arr
      a.push(args[i][j]);
      if (i === max)
        r.push(a);
      else
        helper(a, i + 1);
    }
  }
  helper([], 0);
  return r;
}

export const getParameterVectorValues = (parameterInputs) => {
  const input = cartesian(...parameterInputs);
  let outputArray = []
  for (let i = 0; i < input[0]?.length; i++) {
    let parameterVector = "";
    for (let j = 0; j < input?.length; j++) {
      parameterVector += ',' + input[j][i];
    }
    outputArray.push(parameterVector.substring(1));
  }
  return outputArray;
}

export const dispalyNullIndicator = (source) => {
  const vectorGenerator = Object.values(source).map((param) => param?.values.filter((value) => value.toString() === 'null')).filter((param) => param.length > 0)
  return vectorGenerator.length > 0;
}

export const getParameterVectors = (source) => {
  const removeDuplicateNulls = Object.values(source).map((item) => {
    return [...new Set(item.values)];
  })

  const vectorGenerator = Object.values(removeDuplicateNulls).filter((param) => param.length > 0).map((val) => {
    return val;
  })

  let prameterVectors = getParameterVectorValues(vectorGenerator);
  let vectorValues = [];
  Object.keys(source).forEach((key, index) => {
    if (prameterVectors[index] || prameterVectors[index] === "") {
      vectorValues.push({
        parameterName: key,
        parameterVectorValue: prameterVectors[index],
        parameterKey: source[key].parameter
      })
    }
  });
  return vectorValues
}

export const updateParameterValues = (modelData, initValues, vectorresults) => {
  const vectorParameterNames = vectorresults?.map(function (vectorresult) { return vectorresult.parameterName });
  let newinitValues = JSON.parse(JSON.stringify(initValues));

  const getParameterKeyByDisplayName = (modelObj, pName) => {
    let result = null;
    for (const key in modelObj) {
      if (modelObj[key].type === GROUP) {
        result = getParameterKeyByDisplayName(modelObj[key], pName);
        if (result) {
          break;
        }
      }
      if (modelObj[key].type === PARAMETER && result === null && pName === modelObj[key]?.displayName) {
        result = key;
        break;
      }
    }
    return result;
  }

  vectorParameterNames.forEach((pName) => {
    const pKey = getParameterKeyByDisplayName(modelData, pName);
    const param = vectorresults.find((param) => param.parameterName === pName)
    if (pKey) {
      newinitValues[pKey].value = param.parameterVectorValue
      newinitValues[pKey].isVectorGenerated = true;
      newinitValues[pKey].isBinding = false;
    }
  })

  return newinitValues;
}

export const hasAnyDuplicateValues = (inputs) => {
  inputs = inputs?.map((input) => {
    return input.toString();
  })
  return (new Set(inputs)).size !== inputs.length;
}

export const isValidForm = (formErrors) => {
  const hasAnyErrors = Object.keys(formErrors || {}).length > 0;
  return !hasAnyErrors
}

export const getParameterErrorIfAny = (parameterValues) => {
  const anyBlanks = parameterValues?.find((param) => param === '');
  const isNotNumber = parameterValues?.filter((param) => !param.includes(EMPTY_VAL))
    .filter((param) => isNaN(param))
    .filter((param) => !param.includes(ALIAS_START))

  if (anyBlanks !== undefined)
    return INVALID_INPUT;

  if (isNotNumber.length > 0)
    return INVALID_NUMBER;

  if (hasAnyDuplicateValues(parameterValues))
    return VECTOR_VALUE_UNIQUE;

  return null;
}

export const removeFormError = (formErrors, parameterName) => {
  delete formErrors[parameterName];
  return formErrors;
}
export const removeParameterValueError = (parameterValuseErrors, parameterName) => {
  delete parameterValuseErrors[parameterName];
  return parameterValuseErrors;
}
export const checkDuplicateValidations = (inputArrya) => {
  let duplicate = [];
  for (let i = 0; i < inputArrya.length; i++) {
    for (let j = i + 1; j < inputArrya.length; j++) {
      if (inputArrya[i] && inputArrya[i]?.toString() === inputArrya[j]?.toString() && inputArrya[j]) {
        duplicate.push(j)
        duplicate.push(i)
      }
    }
  }
  let uniq = [...new Set(duplicate)];
  return uniq;
}

export const checkEmptyValidations = (inputArrya) => {
  let duplicate = [];
  for (let i = 0; i < inputArrya?.length; i++) {
    if (inputArrya[i] === '') {
      duplicate.push(i);
    }
  }
  return duplicate;
}

export const resolveTooltipAliases = (parameterName, inputMetaData) => {
  const bindingKey = parameterName.replace(ALIAS_START, "").replace(ALIAS_END, "");
  return inputMetaData?.aliases?.[bindingKey]?.path
}

export const getAliasesData = (parameterName, inputMetaData) => {
  const bindingKey = parameterName?.replace(ALIAS_START, "").replace(ALIAS_END, "");
  const path = inputMetaData?.aliases?.[bindingKey]?.path;
  const value = inputMetaData?.aliases?.[bindingKey]?.sourceValue;
  const sourceNodeId = inputMetaData?.aliases?.[bindingKey]?.sourceNodeId;
  const sourceUnit = inputMetaData?.aliases?.[bindingKey]?.sourceUnit;
  const origin = inputMetaData?.aliases?.[bindingKey]?.origin;
  const valueType = inputMetaData?.aliases?.[bindingKey]?.valueType;
  const name = inputMetaData?.aliases?.[bindingKey]?.name;
  const sourcePath = inputMetaData?.aliases?.[bindingKey]?.sourcePath;
  const columnSourceDisplayName = inputMetaData?.aliases?.[bindingKey]?.columnSourceDisplayName;
  const sourceParamDisplayName = inputMetaData?.aliases?.[bindingKey]?.sourceParamDisplayName;
  return { path: path, sourceValue: value, sourceNodeId: sourceNodeId, sourceUnit: sourceUnit, origin: origin, valueType: valueType, name: name, sourcePath:sourcePath,
    columnSourceDisplayName: columnSourceDisplayName, sourceParamDisplayName: sourceParamDisplayName
  };
}

export const getAliasesDataWithAlias = (parameterName, aliases) => {
  const bindingKey = parameterName?.replace(ALIAS_START, "").replace(ALIAS_END, "");
  const path = aliases?.[bindingKey]?.path;
  const value = aliases?.[bindingKey]?.sourceValue;
  const sourceNodeId = aliases?.[bindingKey]?.sourceNodeId;
  const sourceUnit = aliases?.[bindingKey]?.sourceUnit;
  const origin = aliases?.[bindingKey]?.origin;
  const valueType = aliases?.[bindingKey]?.valueType;
  const name = aliases?.[bindingKey]?.name;
  return { path: path, sourceValue: value, sourceNodeId: sourceNodeId, sourceUnit: sourceUnit, origin: origin, selectedParameter: aliases?.[bindingKey]?.selectedParameter, valueType: valueType, name: name};
}

export const addBindingToMetaData = (inputMetaData, setInputMetaData, path, nodeId, targetValue, sourceParamUnitValue = "", bindingKey, selectedParameter, origin, name) => {
  const aliases = inputMetaData?.aliases || {};
  const newKey = Object.keys(aliases).length === 0 ? 'V1' : `V${+Object?.keys(aliases)?.pop()?.replace("V", "") + 1}`;
  const aliasesData = {
    sourceNodeId: parseInt(nodeId),
    path: path,
    sourceValue: (targetValue === EMPTY_VAL || targetValue === null) ? "null" : parseFloat(targetValue),
    origin: origin,
    sourceUnit: sourceParamUnitValue,
    bindingKey,
    selectedParameter,
    name: name
  }
  inputMetaData.aliases = { ...aliases, [newKey]: aliasesData };
  setInputMetaData({ ...inputMetaData })
  return newKey
}

export const addDetailsToMetaData = (aliasesData, binding, nodeId, targetValue, sourceParamUnitValue = "", bindingKey, selectedParameter, origin, name=null) => {
  const newKey = Object.keys(aliasesData).length === 0 ? 'V1' : `V${+Object?.keys(aliasesData)?.pop()?.replace("V", "") + 1}`;
  const newAliasesData = {
    sourceNodeId: parseInt(nodeId),
    path: binding,
    sourceValue: (targetValue === EMPTY_VAL || targetValue === null) ? "null" : parseFloat(targetValue),
    origin: origin,
    sourceUnit: sourceParamUnitValue,
    bindingKey,
    selectedParameter,
    valueType: FLOAT,
    name: name
  }
  return { newKey, aliasesData: newAliasesData }
}

export const updateAllInputsValidations = (vectorgeneratorSource) => {
  let formerrors = {};
  let paramerterValueErrors = {};
  Object.keys(vectorgeneratorSource).forEach((key, index) => {
    let tempArray = [];
    const parameter = vectorgeneratorSource[key];
    for (let i = 0; i <= parameter?.length; i++) {
      if (parameter[i] === '') {
        formerrors[key] = INVALID_INPUT;
        tempArray.push(i);
        paramerterValueErrors[key] = tempArray;
      }
    }
    if (formerrors[key] !== INVALID_INPUT) {
      let duplicatesArray = checkDuplicateValidations(parameter);
      if (duplicatesArray.length > 0) {
        formerrors[key] = VECTOR_VALUE_UNIQUE;
        paramerterValueErrors[key] = duplicatesArray;
      }
    }
  });
}

export const formatInputMetaData = (data) => {
  if (data?.aliases) {
    const aliasesData = data?.aliases;
    Object.keys(data?.aliases || {}).forEach((key, index) => {
      if (
        aliasesData[key].sourceValue === "" ||
        aliasesData[key].sourceValue === "null" ||
        aliasesData[key].sourceValue === null
      ) {
        aliasesData[key].sourceValue = null;
      }
    });
  }
  if (data?.vectorGeneratorSource) {
    let inputMetaData = JSON.parse(JSON.stringify(data?.vectorGeneratorSource[DEFAULTVECTORTABNAME]) || {});
    Object.keys(inputMetaData).forEach((key, index) => {
      inputMetaData[key].values = inputMetaData[key]?.values.map((value) => {
        if (!isNaN(value)) {
          return parseFloat(value);
        }
        return value;
      })
    });
  }
  return data;
};

export const extractAliasKey = (input) => {
  if (input?.toString().includes(ALIAS_START)) {
    return input.replace(ALIAS_START, "").replace(ALIAS_END, "");
  }
  return input;
}

export const resolveAliases = (parameterName, inputMetaData, indicator) => {
  const bindingKey = extractAliasKey(parameterName);
  return inputMetaData?.aliases?.[bindingKey]?.[indicator]
}

export const resolveAlias = (input, aliases, displayNull = false) => {

  const isInputString = typeof (input) === STRING
  const isInputincludesAliasStart = isInputString && input?.includes(ALIAS_START)

    if (Array.isArray(input)) {
    return input.map((value) => resolveAlias(value, aliases, displayNull))
  }
  if (isInputincludesAliasStart && input?.includes(',')) {
        return input
          .split(',')
          .map((value) => resolveAlias(value, aliases, displayNull))
          .join(',');
      }
    if (isInputincludesAliasStart) {
      const bindingKey = extractAliasKey(input);
      const inputValue = aliases?.[bindingKey]?.sourceValue;
      if ((inputValue === '' || inputValue === null || inputValue === EMPTY_VAL) && displayNull) return EMPTY_VAL;
      return inputValue === '' ? EMPTY_VAL : inputValue
  }
  if (typeof input === OBJECT) {
    return EMPTY_VAL
  }

  return input;
}

export const resolveParamValues = (parameterValues, aliases) => {
  if (parameterValues instanceof Array) {
    return [...parameterValues.map((value) => {
      if (value?.toString().includes(ALIAS_START)) {
        return resolveAlias(value, aliases)
      }
      return value;
    })]
  }

}

export const resolveAllParamValues = (source, aliases) => {
  Object.keys(source).forEach((key) => {
    const parameterValues = source[key];
    source[key] = resolveParamValues(parameterValues, aliases)
  });

  return { ...source };
}

export const deleteAlias = (aliasName, inputMetaData) => {
  const aliasesKey = aliasName?.toString()?.replace(ALIAS_START, "")?.replace(ALIAS_END, "");
  let aliasesCopy = JSON.parse(JSON.stringify(inputMetaData?.['aliases']));
  if (inputMetaData?.['aliases'].hasOwnProperty(aliasesKey)) {
    delete aliasesCopy?.[aliasesKey];
  }
  return {...inputMetaData, aliases: aliasesCopy};
}

export const sortParameterValues = (values) => {
  const parameterValues = values?.sort((a, b) => {
    let fa = a.id ? a.id.toLowerCase() : a.name.toLowerCase(),
    fb = b.id ? b.id.toLowerCase() : b.name.toLowerCase();

    if (fa < fb) {
      return -1;
    }
    if (fa > fb) {
      return 1;
    }
    return 0;
  });
  return parameterValues;
}

export const sortVectorObject = (source) => {
  let duplicateObject = {};
  if (Object.keys(source).length > 1) {
    let keys = Object.keys(source);
    keys.sort((a, b) => source[a]?.order - source[b]?.order)
    keys.forEach((parameter) => duplicateObject[parameter] = source[parameter])
    return duplicateObject
  } else return source
}

export const validateVectorGenerator = (initValues, inputMetaData) => {
  const vectorgeneratorSource = JSON.parse(JSON.stringify({ ...inputMetaData?.vectorGeneratorSource?.[DEFAULTVECTORTABNAME] }) || {})
  let vectorGeneratorButtonFlag = false;
  Object.keys(vectorgeneratorSource).forEach((key, index) => {
    const parameter = vectorgeneratorSource[key]?.values;
    for (let i = 0; i < parameter?.length; i++) {
      if (parameter[i]?.toString()?.includes(ALIAS_START)) {
        const value = resolveAlias(parameter[i], inputMetaData?.aliases);
        if (Array.isArray(value)) {
          vectorGeneratorButtonFlag = true;
        }
      }
    }
  })
  let hasAnyInvalidVectorParameter = false;
  Object.keys(vectorgeneratorSource).forEach((key)=>{
    const parameterKey = vectorgeneratorSource[key]?.parameter;
    if(initValues[parameterKey]?.isVectorGenerated === false && !hasAnyInvalidVectorParameter){
      hasAnyInvalidVectorParameter = true;
    }
  })

  return vectorGeneratorButtonFlag || hasAnyInvalidVectorParameter;
}

const getMatchingConfigObjects = (array, obj) => {
  const parameterNames = array.map(param => param.parameterKey);
  const matchingObjects = {};
  parameterNames.forEach(name => {
      if (obj[name]) {
          matchingObjects[name] = obj[name];
      }
  });
  return matchingObjects;
}


export const getModifiedMetaData = (newinitValues, metaData, vectorGeneratorSource) => {
  const matchedObject = getMatchingConfigObjects(vectorGeneratorSource, newinitValues);
  if (Object.keys(matchedObject).length) {
    const data = { ...metaData.aliases };
    for (const key in matchedObject) {
      if (matchedObject[key]["isBinding"] && matchedObject[key]["value"].includes(ALIAS_START)) {
        const aliasKey = matchedObject[key]["value"]?.replace(ALIAS_START, "").replace(ALIAS_END, "");
        delete data[aliasKey];
      }
    }
    return {
      ...metaData,
      aliases: data
    };
  }
  else {
    return metaData
  }
}
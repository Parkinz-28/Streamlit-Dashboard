import { isDimensionsAllowed, hasCommaOrSemiColon, getValidationRuleErrors, getValidationRuleErrorsForMMT } from "@core/utilities/dataModelUtilities";
import { GUIUNIT, SOURCENODEID, OBJECT, MODEL_KEYS, FLOAT, COMPLEX, ERRORS_MESSAGES, AGGREGATOR, SOURCEVALUE, MMT_TASKID, VALUE, EMPTY_VAL, TEXTBOX, AC_DC_ARRESTOR_TASKIDS, MANDATORY_PARAMETER_ARRESTER, ARRESTER_INFO, ALIAS_NAME, PATH, TSE_TASK_IDS, ARRESTERTABLE, isenabled, isrequired, options, PARAMETER_KEY_MAX, PARAMETER_KEY_MIN, PARAMETER_KEY_STEP, PARAMETER_KEY_Q, PARAMETER_KEY_P } from '@core/constants';
import { isVectorSizeValid, resetRowsandColumns} from "@core/utilities/vectorValidation";
import { convertBindingValueToString, convertVectorArrayToString, hasAnEntry } from '@core/utilities/misc';
import { resolveAliases, isSourceNodeAvailable, validateVectorGenerator } from "../vectorGenerator/vectorGeneratorUtil";
import jsonLogic from "json-logic-js-enhanced";
import { taskExecutionStatus, messageKeys } from "@core/enums";
import { hasBinding } from "@core/utilities/metaDataUtilities";

export const updateAllParameterErrors = (NodeObj, isVectorValidationRequired, selectedNode, Nodes, aliasError, flatJsonInput) => {
  if (selectedNode?.nodeDetails) {
    let hasAnyError = false;
    let isVectorSizeErrorFound = false;
    const isAggregator = selectedNode?.nodeDetails?.data?.taskType?.toString() === AGGREGATOR[1];
    const isTSENode = TSE_TASK_IDS.includes(selectedNode?.nodeDetails?.data?.taskId);
    const isMMntNode = MMT_TASKID?.includes(selectedNode?.nodeDetails?.data?.taskId);
    resetRowsandColumns();
    const validateGroupObj = (groupObj, key) => {
      for (const pkey in groupObj) {
        const paramObj = groupObj[pkey];
        if (paramObj?.type === MODEL_KEYS.Group) {
          validateNodeObj(paramObj)
        }
          if (paramObj?.type === MODEL_KEYS.Parameter && !isMMntNode) {
          for (const paramkey in paramObj) {
            if (typeof paramObj[paramkey] === OBJECT && !Array.isArray(paramObj[paramkey])) {
              if (
                (paramObj[paramkey]?.isEnabled || paramObj[paramkey].isReadOnly) &&
                paramObj[paramkey].hasOwnProperty(MODEL_KEYS.ValidationRules)
              ) {
                const validatableObj = { ...paramObj[paramkey], value: flatJsonInput[pkey][paramkey], isBinding: flatJsonInput[pkey]?.isBinding ? flatJsonInput[pkey]?.isBinding : false, isFormulaGenerated: flatJsonInput[pkey]?.isFormulaGenerated ?? false };
                let sourceNodeId = resolveAliases(validatableObj.value, selectedNode?.InputMetadata, SOURCENODEID);
                let isSourceNodeUndefined = validatableObj.isBinding && !(selectedNode?.nodeStatus === taskExecutionStatus?.Success || selectedNode?.nodeStatus === taskExecutionStatus?.Failed) ? isSourceNodeAvailable(sourceNodeId, Nodes) : false;
                if (validatableObj?.isBinding) {
                  const resolvedValue = resolveAliases(
                    validatableObj.value,
                    selectedNode.InputMetadata,
                    SOURCEVALUE
                  );
                  validatableObj.value = convertBindingValueToString(resolvedValue);
                  //commeted the below line because isBinding is getting false while calculating the node
                  //validatableObj.isBinding = false;
                }
                if (validatableObj?.isFormulaGenerated) {
                  validatableObj.value = selectedNode?.InputMetadata?.formulas[pkey]?.value === "null" ? null : parseFloat(selectedNode?.InputMetadata?.formulas[pkey]?.value);
                }
                let errors = getValidationRuleErrors(
                  selectedNode,
                  validatableObj,
                  isVectorValidationRequired,
                  isAggregator,
                  isSourceNodeUndefined,
                  isTSENode
                );

                if (!errors.length && key === ARRESTER_INFO && pkey === ALIAS_NAME && aliasError) {
                  errors = [ERRORS_MESSAGES['UniqueAliasName']];
                }
                // handling vector size validation.
                isVectorValidationRequired = validatableObj?.InputParameterDimensionType ==='1D' || validatableObj?.InputParameterDimensionType ==='2D' || isVectorValidationRequired;
                if (isVectorValidationRequired && !isVectorSizeErrorFound) {
                  isVectorSizeErrorFound = validateVectorSizeValidaion(validatableObj, selectedNode)
                }
                if (errors?.length) {
                  paramObj[MODEL_KEYS.Errors] = [...errors];
                  //This is will work only Uc/CCOV is null
                  if(MANDATORY_PARAMETER_ARRESTER.includes(pkey)){
                    NodeObj.inserted_values[ARRESTERTABLE][MODEL_KEYS.Errors] = [ ERRORS_MESSAGES['InvalidInputArrester']];
                  }
                  if (!hasAnyError) {
                    hasAnyError = true;
                  }
                } else {
                  delete paramObj[MODEL_KEYS.Errors];
                }
              }
            }
          }
        }
        if (
          paramObj?.type === MODEL_KEYS.Parameter &&
          MMT_TASKID.includes(selectedNode?.nodeDetails?.data?.taskId)
        ) {
          let valueObject = { ...paramObj[VALUE] };
          if(valueObject.hasOwnProperty(VALUE) ){
            valueObject = getValidatableObj(valueObject, VALUE,flatJsonInput[pkey]);
          }
          if (valueObject?.isBinding) {
            valueObject.value = resolveAliases(
              flatJsonInput[pkey]?.value,
              selectedNode.InputMetadata,
              SOURCEVALUE
            );
          }
          let errors = getValidationRuleErrorsForMMT(
            valueObject,
            { ...paramObj[MODEL_KEYS.TolPctMax], value: flatJsonInput[pkey][MODEL_KEYS.TolPctMax] },
            { ...paramObj[MODEL_KEYS.TolPctMin], value: flatJsonInput[pkey][MODEL_KEYS.TolPctMin] }
          );
          if (errors?.length) {
            paramObj[MODEL_KEYS.Errors] = [...errors];
            if (!hasAnyError) {
              hasAnyError = true;
            }
          } else {
            delete paramObj[MODEL_KEYS.Errors];
          }
        }
      }
    }
    const validateNodeObj = (NodeObj) => {
      for (const key in NodeObj) {
        if (NodeObj[key]?.type === MODEL_KEYS.Group) {
          const groupObj = NodeObj[key];
          validateGroupObj(groupObj, key)
        }
      }
    }

    validateNodeObj(NodeObj)

    if (isVectorSizeErrorFound) {
      updateVectorSizeValidationError(NodeObj, selectedNode, flatJsonInput);
      return true;
    }
    let isVectorGeneratorValid = validateVectorGenerator(flatJsonInput, selectedNode?.InputMetadata);
    if(isVectorGeneratorValid){
      return true;
    }
    return hasAnyError;
  }
};

export const updateBindingErrors = (NodeObj, isVectorValidationRequired, selectedNode, Nodes, initValuesJson) => {
  if (selectedNode?.nodeDetails && (!AC_DC_ARRESTOR_TASKIDS.includes(selectedNode?.nodeDetails?.data?.taskId))) {
    const isAggregator = selectedNode?.nodeDetails?.data?.taskType?.toString() === AGGREGATOR[1];
    const isTSENode = TSE_TASK_IDS.includes(selectedNode?.nodeDetails?.data?.taskId);
    let hasAnyError = false;
    for (const key in NodeObj) {
      if (NodeObj[key]?.type === MODEL_KEYS.Group) {
        const groupObj = NodeObj[key];
        for (const pkey in groupObj) {
          const paramObj = groupObj[pkey];
          if (paramObj?.type === MODEL_KEYS.Parameter) {
            for (const paramkey in paramObj) {
              if (typeof paramObj[paramkey] === OBJECT && !Array.isArray(paramObj[paramkey])) {
                if (
                  paramObj[paramkey]?.isEnabled &&
                  "isBinding" in paramObj[paramkey] && paramObj[paramkey]["isBinding"] &&
                  hasBinding(paramObj[paramkey][VALUE])
                ) {
                  if (paramObj[paramkey].hasOwnProperty(MODEL_KEYS.ValidationRules)) {
                    delete paramObj[MODEL_KEYS.Errors];
                    const validatableObj = getValidatableObj(paramObj, VALUE, initValuesJson);
                    let sourceNodeId = resolveAliases(validatableObj.value, selectedNode.InputMetadata, SOURCENODEID)
                    validatableObj.value = resolveAliases(validatableObj.value, selectedNode.InputMetadata, SOURCEVALUE)
                    let isSourceNodeUndefined = validatableObj.isBinding && !(selectedNode?.nodeStatus === taskExecutionStatus?.Success || selectedNode?.nodeStatus === taskExecutionStatus?.Failed) ? isSourceNodeAvailable(sourceNodeId, Nodes) : false;
                    let errors = getValidationRuleErrors(
                      selectedNode,
                      validatableObj,
                      isVectorValidationRequired,
                      isAggregator,
                      isSourceNodeUndefined,
                      isTSENode
                    );
                    if (errors?.length) {
                      paramObj[MODEL_KEYS.Errors] = [...errors];
                      if (!hasAnyError) {
                        hasAnyError = true;
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
    return hasAnyError;
  }
  if (AC_DC_ARRESTOR_TASKIDS.includes(selectedNode?.nodeDetails?.data?.taskId)) {
    let hasAnyError = false;
    let general_inputs = NodeObj?.general_inputs;
    let inserted_Value = NodeObj?.inserted_values;
    for (const paramkey in general_inputs) {
      if (typeof general_inputs[paramkey] === OBJECT && (MANDATORY_PARAMETER_ARRESTER.includes(paramkey))) {
        if (
          general_inputs[paramkey]?.value.hasOwnProperty(MODEL_KEYS.ValidationRules) &&
          MODEL_KEYS.isBinding in general_inputs[paramkey]?.value && general_inputs[paramkey]?.value[MODEL_KEYS.isBinding] &&
          hasBinding(general_inputs[paramkey]?.value[VALUE])
        ) {
          delete general_inputs[paramkey][MODEL_KEYS.Errors];
          const validatableObj = { ...general_inputs[paramkey]?.value, value: initValuesJson[pkey]?.value };
          validatableObj.value = resolveAliases(validatableObj.value, selectedNode.InputMetadata, SOURCEVALUE)
          let errors = getValidationRuleErrors(
            selectedNode,
            validatableObj,
            isVectorValidationRequired,
            false
          );
          if (errors?.length) {
            general_inputs[paramkey][MODEL_KEYS.Errors] = [...errors];
            inserted_Value[ARRESTERTABLE][MODEL_KEYS.Errors] = [ERRORS_MESSAGES['InvalidInputArrester']]
            if (!hasAnyError) {
              hasAnyError = true;
            }
          }
        }
      }
    }
    let sipl_lipl_inputs = NodeObj?.sipl_and_lipl_inputs;
    for (const paramkey in sipl_lipl_inputs) {
      if (typeof sipl_lipl_inputs[paramkey] === OBJECT) {
        if (
          sipl_lipl_inputs[paramkey]?.value?.hasOwnProperty(MODEL_KEYS.ValidationRules) &&
          MODEL_KEYS.isBinding in sipl_lipl_inputs[paramkey]?.value && sipl_lipl_inputs[paramkey]?.value[MODEL_KEYS.isBinding] &&
          hasBinding(sipl_lipl_inputs[paramkey]?.value[VALUE])
        ) {
          delete sipl_lipl_inputs[paramkey][MODEL_KEYS.Errors];
          const validatableObj = { ...sipl_lipl_inputs[paramkey]?.value, value: initValuesJson[pkey]?.value };
          validatableObj.value = resolveAliases(validatableObj.value, selectedNode.InputMetadata, SOURCEVALUE)
          let errors = getValidationRuleErrors(
            selectedNode,
            validatableObj,
            isVectorValidationRequired,
            false
          );
          if (errors?.length) {
            sipl_lipl_inputs[paramkey][MODEL_KEYS.Errors] = [...errors];
            if (!hasAnyError) {
              hasAnyError = true;
            }
          }
        }
      }
    }
    return hasAnyError;
  }
};

export const updateErrorsWhileDeletion = (
  NodeObj,
) => {
  let hasAnyError = false;
  for (const key in NodeObj) {
    if (NodeObj[key]?.type === MODEL_KEYS.Group) {
      const groupObj = NodeObj[key];
      for (const pkey in groupObj) {
        const paramObj = groupObj[pkey];
        if (paramObj?.type === MODEL_KEYS.Parameter) {
          for (const paramkey in paramObj) {
            if (
              typeof paramObj[paramkey] === OBJECT &&
              !Array.isArray(paramObj[paramkey])
            ) {
              if (
                (paramObj[paramkey]?.isEnabled || paramObj[paramkey]?.isReadOnly) &&
                paramObj[paramkey].hasOwnProperty(MODEL_KEYS.ValidationRules)
              ) {
                if (paramObj[MODEL_KEYS.Errors]) {
                  if (!hasAnyError) {
                    hasAnyError = true;
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  return hasAnyError;
};

const validateVectorSizeValidaion = (props, selectedNode) => {
    let isVectorSizeErrorFound = false;
    let prop = { ...props };
    if (prop?.isBinding && hasBinding(prop?.value)) {
      const resolvedValue = resolveAliases(
        prop.value,
        selectedNode.InputMetadata,
        SOURCEVALUE
      );
      prop.value = convertBindingValueToString(resolvedValue);
    }
    const stringValue = convertVectorArrayToString(prop?.value);
    if (isEligibleVectorProperty(prop, selectedNode)) {
        const isVectorSizeNOTValid = isVectorSizeValid(stringValue,selectedNode?.additional_configuration?.ExcludeScalarUserValues);
        if (isVectorSizeNOTValid) {
            isVectorSizeErrorFound = true;
        }
    }
    return isVectorSizeErrorFound;
}

const hasParameterErrors = (paramObj) => {
  return (
    paramObj?.type === MODEL_KEYS.Parameter &&
    paramObj.hasOwnProperty(MODEL_KEYS.Errors)
  );
};

const checkGroupForErrors = (groupObj) => {
  for (const pkey in groupObj) {
    if (hasParameterErrors(groupObj[pkey])) {
      return true;
    }
  }
  return false;
};
export const anyParameterHasErrors = (NodeObj) => {
  for (const key in NodeObj) {
    if (NodeObj[key]?.type === MODEL_KEYS.Group) {
      if (checkGroupForErrors(NodeObj[key])) {
        return true;
      }
    }
  }
  return false;
};

export const setModelPathValue = (model, path, newValue) => {
    const [firstKey, ...remainingKeys] = path.split('.');
    return {
        ...model,
        [firstKey]: remainingKeys.length
            ? setModelPathValue(model[firstKey], remainingKeys.join('.'), newValue)
            : newValue
    }
}

export const addKeyToPath = (obj, path, key, value) => {
  const keys = path.split('.')
  let currentObj = obj;
  for (const k of keys) {
    if (currentObj.hasOwnProperty(k)) {
      currentObj = currentObj[k];
    }
    else {
      return;
    }
  }
  currentObj[key] = value;
  return obj;
}


export const getValueByPath = (model, path) => {
  return path?.split('.')
  .reduce((acc,key) => (acc?.[key] !== undefined) ? acc[key] : undefined, model)
}

export const DisableAllParameters = (obj) => {
    for (const key in obj) {
        if (obj[key]?.type === MODEL_KEYS.Group) {
            DisableAllParameters(obj[key]);
        }
        if (obj[key]?.type === MODEL_KEYS.Parameter) {
            for (const pkey in obj[key]) {
                if (
                    typeof obj[key][pkey] === OBJECT &&
                    !Array.isArray(obj[key][pkey])
                ) {
                    if (obj[key][pkey].hasOwnProperty(MODEL_KEYS.isEnabled)) {
                        obj[key][pkey][MODEL_KEYS.isEnabled] = false;
                    }
                }
            }
        }
    }
    return obj;
};

const isEnabledTextBox = (prop) => {
    return prop?.ui_type === MODEL_KEYS.TextBox && prop.isEnabled
}

const isEligibleVectorProperty = (props, selectedNode) => {
    let prop = { ...props };
    if (prop?.isBinding && hasBinding(prop?.value)) {
      const resolvedValue = resolveAliases(
        prop.value,
        selectedNode.InputMetadata,
        SOURCEVALUE
      );
      prop.value = convertBindingValueToString(resolvedValue);
    }
    let enable = isEnabledTextBox(prop)
    let type = (prop.value_type === FLOAT || prop.value_type === COMPLEX)
    let entry = hasAnEntry(prop.value)
    let coma = hasCommaOrSemiColon(prop.value);
    let isVectorValidationRequired = isDimensionsAllowed(selectedNode?.additional_configuration);
    if(prop?.InputParameterDimensionType !== undefined){
      isVectorValidationRequired = prop?.InputParameterDimensionType === '1D' || prop?.InputParameterDimensionType === '2D'
    }
    if (isVectorValidationRequired) {
      if (selectedNode?.additional_configuration?.ExcludeScalarUserValues) {
        return (enable && type && entry && coma)
      }else{
        return (enable && type && entry)
      }
    }
}

export const updateVectorSizeValidationError = (InputGroups, selectedNode, flatJsonInput) => {
    Object.entries(InputGroups)
        .filter(([_, groupItem]) => groupItem.type === MODEL_KEYS.Group)
        .forEach(([_, groupItem]) => {
            return Object.entries(groupItem)
                .filter(([_, paramItem]) =>
                    paramItem.type === MODEL_KEYS.Parameter)
                .forEach(([paramKey, paramItem]) => {
                    return Object.entries(paramItem)
                        .filter(([propKey, propItem]) =>
                            propItem.type === MODEL_KEYS.Property
                            && propItem.ui_type === MODEL_KEYS.TextBox
                            && propItem.isEnabled
                            && isEligibleVectorProperty({...propItem, value: flatJsonInput[paramKey][propKey]}, selectedNode))
                        .forEach((prop) => {
                            if (paramItem.hasOwnProperty(MODEL_KEYS.Errors))
                                paramItem[MODEL_KEYS.Errors] = [...paramItem[MODEL_KEYS.Errors], ERRORS_MESSAGES[messageKeys.DimensionMismatch]]
                            else
                                paramItem[MODEL_KEYS.Errors] = [ERRORS_MESSAGES[messageKeys.DimensionMismatch]]
                        })
                })
        })
}

export const getValidatableObj = (paramObject, valueKey,initParamObject) => {
  return { ...paramObject, value: initParamObject[valueKey], isBinding: initParamObject.isBinding, isFormulaGenerated: initParamObject.isFormulaGenerated};
}
export const handleErrors = (paramObject, valueKey, selectedNode, parameterKey, initParamObject) => {
    let errors;
    const isVectorValidationRequired = isDimensionsAllowed(selectedNode?.additional_configuration);
    if(selectedNode?.nodeDetails){
        const isAggregator = selectedNode?.nodeDetails?.data?.taskType?.toString() === AGGREGATOR[1];
        const isTSENode = TSE_TASK_IDS.includes(selectedNode?.nodeDetails?.data?.taskId);
    const hasAnyDimensionErrors =
        paramObject?.hasOwnProperty(MODEL_KEYS.Errors) &&
        paramObject[MODEL_KEYS.Errors].includes(
            ERRORS_MESSAGES[messageKeys.DimensionMismatch]
        );
        
    const validatableObj = getValidatableObj(paramObject[valueKey], valueKey,initParamObject);
    if (validatableObj?.isBinding) {
        validatableObj.value = resolveAliases(initParamObject.value, selectedNode.InputMetadata, SOURCEVALUE)
    }
    if (validatableObj?.isFormulaGenerated){
        validatableObj.value = parseFloat(selectedNode?.InputMetadata?.formulas[parameterKey]?.value)
    }

    if(MMT_TASKID.includes(selectedNode?.nodeDetails?.data?.taskId)){
      let valueObject = {...paramObject[VALUE]};
        if(valueObject?.isBinding){
            valueObject.value = resolveAliases(initParamObject.value, selectedNode.InputMetadata, SOURCEVALUE);
        }
        errors = getValidationRuleErrorsForMMT(
          validatableObj, {...paramObject[MODEL_KEYS.TolPctMax], value: initParamObject.tolPctMax}, {...paramObject[MODEL_KEYS.TolPctMin], value: initParamObject.tolPctMin}, 

        );
    }else{
        errors = getValidationRuleErrors(
            selectedNode,
            validatableObj,
            isVectorValidationRequired,
            isAggregator,
            false,
            isTSENode
        );
    }
    if (hasAnyDimensionErrors) {
        errors = [...errors, ERRORS_MESSAGES[messageKeys.DimensionMismatch]];
    }
    if (errors?.length) {
        paramObject["errors"] = [...errors];
        selectedNode.Input.isInputsHasAnyValidationErrors = true;
    } else {
        delete paramObject[MODEL_KEYS.Errors];
        if (
            !anyParameterHasErrors(selectedNode.Input.Input_jsonb)
        ) {
            selectedNode.Input.isInputsHasAnyValidationErrors = false;
        }
    }
    }
}

export const isSame=(object1, object2)=>{
  if(typeof object1 === OBJECT && typeof object2 !== OBJECT){
    return false;
  }
    return String(object1) === String(object2);
}

/**
 * Below Function Compares two Object and their values, if values and object structures were same it return true else false.
 */
export const isSameObjects=(object1,object2)=>{
    if(typeof object1 !== typeof object2){
        return false;
    }

    if(typeof object1 !== OBJECT || object1 === null){
        return object1 === object2
    }

    let obj1 =  JSON.parse(JSON.stringify(object1));
    let obj2 =  JSON.parse(JSON.stringify(object2));

    // below keys were not in use hence excluding these from comparision.
    delete obj1.nodes;
    delete obj1.path;
    delete obj1.props;
    delete obj2.nodes;
    delete obj2.path;
    delete obj2.props;

    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);

    if(keys1.length !== keys2.length){
        return false;
    }

    for(const key of keys1){
        if(!keys2.includes(key) || !isSameObjects(obj1[key],obj2[key])){
            return false;
        }
    }
    return true;
}

export const updateObjectValue = (object, newValue, path, inputMetaData, valueObject, updateObj) => {
  const stack = path.split(".");  
  const isEnabled = path?.toLowerCase()?.endsWith("isenabled");
  while (stack.length > 1) {
    let key = stack.shift();
    object = object[key];
    if (newValue === false && object?.value?.ui_type === TEXTBOX && isEnabled ) {
      delete object?.errors;
    }
    if(path.toLowerCase().endsWith('value') && object !== undefined){
      let [paramKey, valueKey] = object.path.split(".");
      delete updateObj[paramKey][valueKey]?.errors;
    }
  }
  let last_key = stack.shift();
  object[last_key] = newValue;
};

/**
 * Perform Conditional rendering
 */
export const conditionalRenderingFunction = (item, updateObj, result, inputMetaData, valueObject) => {
  let isConditionalRenderingRequiredOnDataModel = item?.toLowerCase()?.endsWith(isenabled) || item?.toLowerCase()?.endsWith(isrequired) || item?.toLowerCase()?.endsWith(options);
  if(isConditionalRenderingRequiredOnDataModel){
    updateObjectValue(updateObj, result, item, inputMetaData, valueObject, updateObj);
  } else {
    updateObjectValue(valueObject, result, item, inputMetaData, valueObject, updateObj);
  }
};

 export const resolveInput = (inputObject, inputMetaData) => {
   const object = JSON.parse(JSON.stringify(inputObject));
   for (const key in object) {
     const paramValueObj = object[key];
     if (paramValueObj?.[MODEL_KEYS.isBinding]) {
       const resolvedBindingValue = resolveAliases(paramValueObj?.value, inputMetaData, "sourceValue");
       if (resolvedBindingValue === EMPTY_VAL) {
         paramValueObj.value = "";
       } else {
         paramValueObj.value = resolvedBindingValue;
       }
     }
     if (paramValueObj?.[MODEL_KEYS.isFormulaGenerated]) {
       paramValueObj.value =
         inputMetaData.formulas[key].value === "null" ||
         inputMetaData.formulas[key].value === "" ||
         inputMetaData.formulas[key].value === null
           ? null
           : inputMetaData.formulas[key].value;
     }
   }
   return object;
 };

 export const loopingOverRules = (rules, inputObject, inputMetaData, valueObject) => {
  rules?.forEach((rule) => {
    rule?.target?.map((item) => {
      let resolvedValuesJson = JSON.parse(JSON.stringify(resolveInput(valueObject, inputMetaData)));
      let result = jsonLogic.apply(rule?.condition, resolvedValuesJson);
      conditionalRenderingFunction(item, inputObject, result, inputMetaData, valueObject);
    });
  });
 }

export const generateQuery = (taskId, taskInstanceId, allNodes) => {
  let query = ""
  let arresterNodes = [];
  if(AC_DC_ARRESTOR_TASKIDS.includes(taskId)){
      arresterNodes = allNodes?.filter((node)=>{
          if(node.type === "task" && node.data?.taskId === taskId && node.id !== taskInstanceId)
          return node;
      });
  }
  if(arresterNodes?.length>0)
  {
  for (const node of arresterNodes) {
    const series = `node${node.id}`;
    const workspace_id = `${node.data?.workspaceId}`;
    const task_id = `${node.data?.taskId}`;
    const task_instance_id = `${node.data?.id}`

    query += `
      ${series}: get_task_instance_data(args: {task_id: ${task_id}, task_instance_id: ${task_instance_id}, workspace_id: ${workspace_id}}) {
        alias_name:in_jsonb(path: "AliasName.value")
        task_instance_id
      }`
      }
  }
  else{
      query = "__typename";
  }

  return query
};

export const removeAllSelection =()=> {
  const selection = window.getSelection();
  selection.removeAllRanges();
}

export const updateValue = (object, newValue, path) => {
  const stack = path.split(".");
  while (stack.length > 1) {
    let key = stack.shift();
    object = object[key];
  }
  let last_key = stack.shift();
  object[last_key] = newValue;
};

export const generateLookUpJson = (inputJson,initValues) => {
  const outputJson = {};
  const processProperty = (group,key,pkey,currentPath) => {

    const getValue = (initValues,parameterKey,propertyKey) => {
      if(initValues.hasOwnProperty(parameterKey) && initValues[parameterKey].hasOwnProperty(propertyKey)){
        return initValues[parameterKey][propertyKey];
      }
      return null;
    }

    if (typeof group[key][pkey] === OBJECT && group[key][pkey]?.type === MODEL_KEYS.Property) {
      const initpropertyValue = getValue(initValues,key,pkey)
      const  propertyValue = initpropertyValue?.toString()?.length > 0 ? initpropertyValue : group[key][pkey]?.value;
      
      if (outputJson.hasOwnProperty(key)) {
        outputJson[key] = { ...outputJson[key], [pkey]: propertyValue };
      } else {
        outputJson[key] = { [PATH]: currentPath, [pkey]: propertyValue };
      }
      if (pkey === VALUE) {
        outputJson[key] = { ...outputJson[key], [pkey]: propertyValue };
      }
    }
  }
  const processParameter = (group,key,currentPath) => {
    if (group[key]?.type === MODEL_KEYS.Parameter) {
      for (const pkey in group[key]) {
        processProperty(group,key,pkey,currentPath)
      }
    } else if (group[key]?.type === MODEL_KEYS.Group) {
      processGroup(group[key], currentPath);
    }
  }
  const processGroup =(group, parentPath) => {
    for (const key in group) {
      if (typeof group[key] === OBJECT) {
        const currentPath = parentPath ? `${parentPath}.${key}` : key;
        processParameter(group,key,currentPath)
      }
    }
  }
  processGroup(inputJson, '');
  return outputJson;
}

export const getNavigationDetails = (inputJson) => {
  let result = [];
  let sequenceNo = 0;

  const processGroup = (parentKey, model) => {
    if (model) {
      Object.entries(JSON.parse(JSON.stringify(model)))
        .filter(([_, item]) => item.type === MODEL_KEYS.Parameter && item.hasOwnProperty(VALUE) && item?.value?.ui_type === TEXTBOX)
        .sort(([__, aitem], [_, bitem]) => aitem.order - bitem.order)
        .forEach(([paramKey, _]) => {
          sequenceNo = sequenceNo + 1;
          const navigationObj = {
            textKey: `${paramKey}`,
            path: `${parentKey}.${paramKey}`,
            sequenceNo: sequenceNo
          }
          result.push(navigationObj);
        });

      processObj(parentKey, model)
    }
  };

  const processObj = (parentKey, model) => {
    if (model) {
      Object.entries(JSON.parse(JSON.stringify(model)))
        .filter(([_, item]) => item.type === MODEL_KEYS.Group)
        .sort(([__, aitem], [_, bitem]) => aitem.order - bitem.order)
        .forEach(([groupKey, group]) => {
          const path = parentKey === '' ? groupKey : parentKey + '.' + groupKey
          processGroup(path, group);
        });
    }
  };

  processObj('', inputJson);
  return result;
}

let fileCount; // keeping this variable global to check file number, we need this to enable/disable calculate button if noOfFile=0
export const isCTLModulationParameter = (parameterKey, initValues, selectedNode) => {
  initValues = JSON.parse(JSON.stringify(initValues));
  const getParsedValueForFileEstimate = (value) => {
    if (isNaN(value) && value?.includes(",")) {
      const parts = value?.split(",");
      const parsedValues = parts?.map((part) => {
        const parsedNumValue = parseFloat(part);
        return isNaN(parsedNumValue) ? "" : parsedNumValue;
      });
      return value = parsedValues;
    } else if(Array.isArray(value)) {
      return value
    }
     else {
      const parsedValue = parseFloat(value);
      return value = [parsedValue];
    }
  };

  const displayFileEstimation = (max, min, step, pVal, qVal) => {
    let noFiles;
    if(Array.isArray(max) && Array.isArray(min) && Array.isArray(pVal) && Array.isArray(qVal) && max?.length === min?.length && min?.length === pVal?.length && pVal?.length === qVal?.length){
      let n = max?.length;
      noFiles = 0;

      for (let i = 0; i < n; i++) { 
        let mMax = Math.ceil(Math.round(max[i] / step * 1000) / 1000) * step;
        let mMin = Math.floor(Math.round(min[i] / step * 1000) / 1000) * step;
        if (mMin <= mMax) { 
            noFiles += (mMax - mMin) / step + 1; 
        } 
    }
    } 

    return Math.round(noFiles);
  };

  const getValueOrResolveValue = (initValues) => {
    if(initValues?.isBinding) {
      let resolvedValue = resolveAliases(
        initValues?.value,
        selectedNode.InputMetadata,
        SOURCEVALUE
      )
      return getParsedValueForFileEstimate(JSON.parse(JSON.stringify(resolvedValue)))
    } else {
      return getParsedValueForFileEstimate(initValues?.value)
    }
  }

  const compareParamKeys = (parameterKey) => {
    let result = ''
    if(Array.isArray(parameterKey)) {
      result = true
    } else {
      result = 
      parameterKey === PARAMETER_KEY_MAX ||
      parameterKey === PARAMETER_KEY_MIN ||
      parameterKey === PARAMETER_KEY_STEP ||
      parameterKey === PARAMETER_KEY_Q ||
      parameterKey === PARAMETER_KEY_P
    }
    return result;
  }

  if (
    compareParamKeys(parameterKey)
  ) {
    const maxValue = getValueOrResolveValue(initValues[PARAMETER_KEY_MAX])

    const minValue = getValueOrResolveValue(initValues[PARAMETER_KEY_MIN]);

    const stepValue = getValueOrResolveValue(initValues[PARAMETER_KEY_STEP]);

    const pValue = getValueOrResolveValue(initValues[PARAMETER_KEY_P]);

    const qValue = getValueOrResolveValue(initValues[PARAMETER_KEY_Q]);

    const noOfFiles = displayFileEstimation(
      maxValue,
      minValue,
      stepValue,
      pValue,
      qValue
    );
    fileCount = noOfFiles;
    return noOfFiles;
  } else if (fileCount === 0) {
    return fileCount;
  }
};

export const loopOverRules = (rules, resolvedValueObject, in_data_model) => {
  rules?.forEach((rule) => {
    applyJsonRule(rule, resolvedValueObject, in_data_model)
  });
}

export const applyJsonRule = (rule, resolvedValueObject, in_data_model) => {
  rule?.target?.forEach((item) => {
    let isConditionalRenderingRequiredOnDataModel = item?.toLowerCase()?.endsWith(isenabled) || item?.toLowerCase()?.endsWith(isrequired) || item?.toLowerCase()?.endsWith(options);
    if(isConditionalRenderingRequiredOnDataModel) {
      let result = jsonLogic.apply(rule?.condition, resolvedValueObject);
      updateValue(in_data_model, result, item)
    }
  });
}

export const enableOrDisableParameters = (resultObject) => {
  const updateObject = JSON.parse(JSON.stringify(resultObject));
  const valuesObject = JSON.parse(JSON.stringify(resultObject?.in_jsonb));
  const inputMetaData = JSON.parse(JSON.stringify(resultObject?.in_metadata)) ?? {};
  const resolvedValueObject = resolveInput(valuesObject, inputMetaData);
  if(updateObject?.in_data_model !== null ){
   Object.entries(updateObject?.in_data_model).forEach(([gKey, gValue], gIndex) => {
      if (gValue.type === MODEL_KEYS.Group) {
        Object.entries(gValue).forEach(([pKey, pValue], pIndex) => {
          if (pValue.type === MODEL_KEYS.Parameter) {
            Object.entries(pValue).forEach(([propertyKey, propertyValue], propertyIndex) => {
              if (propertyValue.type === MODEL_KEYS.Property && propertyKey !== GUIUNIT) {
                if(MODEL_KEYS.rules in propertyValue) {
                  loopOverRules(propertyValue?.rules, resolvedValueObject, updateObject?.in_data_model)
                }
              }
            })
          }
        });
      }
    }
  );
  } 
  return updateObject
};
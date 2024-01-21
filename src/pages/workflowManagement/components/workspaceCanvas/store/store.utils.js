import { hasCommaOrSemiColon, getValidationRuleErrors, getValidationRuleErrorsForMMT } from "@core/utilities/dataModelUtilities";
import { SOURCENODEID, OBJECT, MODEL_KEYS, FLOAT, COMPLEX, ERRORS_MESSAGES, ALIAS_START, AGGREGATOR, SOURCEVALUE, MMT_TASKID, VALUE, EMPTY_VAL, CHECKBOX, TEXTBOX, AC_DC_ARRESTOR_TASKIDS, MANDATORY_PARAMETER_ARRESTER, ARRESTER_INFO, ALIAS_NAME, PATH } from '@core/constants';
import { isVectorSizeValid, resetRowsandColumns} from "@core/utilities/vectorValidation";
import { convertBindingValueToString, convertVectorArrayToString, hasAnEntry } from '@core/utilities/misc';
import { resolveAliases, isSourceNodeAvailable } from "../../vectorGenerator/vectorGeneratorUtil";
import jsonLogic from "json-logic-js-enhanced";
import { taskExecutionStatus } from "@core/enums";

export const updateAllParameterErrors = (NodeObj, isVectorValidationRequired, selectedNode, Nodes, aliasError, flatJsonInput) => {
    if(selectedNode?.nodeDetails){
        let hasAnyError = false;
        let isVectorSizeErrorFound = false;
        const isAggregator = selectedNode?.nodeDetails?.data?.taskType?.toString() === AGGREGATOR[1];
        resetRowsandColumns();
        for (const key in NodeObj) {
            if (NodeObj[key]?.type === MODEL_KEYS.Group) {
                const groupObj = NodeObj[key];
                for (const pkey in groupObj) {
                    const paramObj = groupObj[pkey];
                    if (paramObj?.type === MODEL_KEYS.Parameter && selectedNode?.nodeDetails?.data?.taskId !== MMT_TASKID) {
                        for (const paramkey in paramObj) {
                            if (typeof paramObj[paramkey] === OBJECT && !Array.isArray(paramObj[paramkey])) {
                                if (
                                    paramObj[paramkey]?.isEnabled &&
                                    paramObj[paramkey].hasOwnProperty(MODEL_KEYS.ValidationRules)
                                ) {
                                    const validatableObj = { ...paramObj[paramkey] , value: flatJsonInput[pkey]?.value, isBinding: flatJsonInput[pkey]?.isBinding ? flatJsonInput[pkey]?.isBinding : false, isFormulaGenerated: flatJsonInput[pkey]?.isFormulaGenerated ?? false };
                                    let sourceNodeId = resolveAliases(validatableObj.value, selectedNode?.InputMetadata, SOURCENODEID);
                                    let isSourceNodeUndefined = validatableObj.isBinding  && !(selectedNode?.nodeStatus === taskExecutionStatus?.Success  || selectedNode?.nodeStatus === taskExecutionStatus?.Failed) ? isSourceNodeAvailable(sourceNodeId, Nodes) : false;
                                    if (validatableObj?.isBinding) {
                                      const resolvedValue = resolveAliases(
                                        validatableObj.value,
                                        selectedNode.InputMetadata,
                                        SOURCEVALUE
                                      );
                                      validatableObj.value = convertBindingValueToString(resolvedValue);
                                      validatableObj.isBinding = false;
                                    }
                                    if (validatableObj?.isFormulaGenerated){
                                        validatableObj.value = selectedNode?.InputMetadata?.formulas[pkey]?.value === "null" ? null : parseInt(selectedNode?.InputMetadata?.formulas[pkey]?.value);                                     
                                      }
                                    let errors = getValidationRuleErrors(
                                        validatableObj,
                                        isVectorValidationRequired,
                                        isAggregator,
                                        isSourceNodeUndefined
                                    );  

                                    if(!errors.length && key===ARRESTER_INFO && pkey === ALIAS_NAME && aliasError){
                                        errors = [ERRORS_MESSAGES['UniqueAliasName']];
                                    }
                                    // handling vector size validation.
                                    if (isVectorValidationRequired && !isVectorSizeErrorFound) {
                                        isVectorSizeErrorFound = validateVectorSizeValidaion(paramObj[paramkey], selectedNode)
                                    }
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
                    }
                    if (
                      paramObj?.type === MODEL_KEYS.Parameter &&
                      selectedNode?.nodeDetails?.data?.taskId === MMT_TASKID
                    ) {
                      let valueObject = { ...paramObj[VALUE] };
                      if (valueObject?.isBinding) {
                        valueObject.value = resolveAliases(
                          paramObj[VALUE]?.value,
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
        }
    
        if (isVectorSizeErrorFound) {
            updateVectorSizeValidationError(NodeObj, selectedNode);
            return true;
        }
        return hasAnyError;   
    }
};

export const updateBindingErrors = (NodeObj, isVectorValidationRequired,selectedNode, Nodes, initValuesJson) => {
    if (selectedNode?.nodeDetails && (!AC_DC_ARRESTOR_TASKIDS.includes(selectedNode?.nodeDetails?.data?.taskId))){
        const isAggregator = selectedNode?.nodeDetails?.data?.taskType?.toString() === AGGREGATOR[1];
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
                                    paramObj[paramkey][VALUE].startsWith(ALIAS_START)
                                ) {
                                  if(paramObj[paramkey].hasOwnProperty(MODEL_KEYS.ValidationRules)){
                                    delete paramObj[MODEL_KEYS.Errors];
                                    const validatableObj = { ...paramObj[paramkey], value: initValuesJson[pkey]?.value };
                                    let sourceNodeId = resolveAliases(validatableObj.value, selectedNode.InputMetadata, SOURCENODEID)
                                    validatableObj.value = resolveAliases(validatableObj.value, selectedNode.InputMetadata, SOURCEVALUE)
                                    let isSourceNodeUndefined = validatableObj.isBinding && !(selectedNode?.nodeStatus === taskExecutionStatus?.Success  || selectedNode?.nodeStatus === taskExecutionStatus?.Failed)  ? isSourceNodeAvailable(sourceNodeId, Nodes) : false;
                                    let errors = getValidationRuleErrors(
                                        validatableObj,
                                        isVectorValidationRequired,
                                        isAggregator,
                                        isSourceNodeUndefined,
                                    );
                                    if (errors?.length) {
                                        paramObj[MODEL_KEYS.Errors] = [...errors];
                                        if (!hasAnyError) {
                                            hasAnyError = true;
                                        }
                                    }
                                  }
                                  if(paramObj[paramkey].hasOwnProperty(MODEL_KEYS.rules) && paramObj[paramkey].rules?.length){
                                    const resolvedValue = resolveAliases(paramObj[paramkey].value, selectedNode.InputMetadata, SOURCEVALUE)
                                    loopingOverRules(paramObj[paramkey].rules, NodeObj, selectedNode.InputMetadata, resolvedValue)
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
    if(AC_DC_ARRESTOR_TASKIDS.includes(selectedNode?.nodeDetails?.data?.taskId)){
        let hasAnyError = false;
        let general_inputs = NodeObj?.general_inputs;
        let inserted_Value = NodeObj?.inserted_values;
        for (const paramkey in general_inputs) {
           if(typeof general_inputs[paramkey] === OBJECT && (MANDATORY_PARAMETER_ARRESTER.includes(paramkey))){
            if (
                general_inputs[paramkey]?.value.hasOwnProperty(MODEL_KEYS.ValidationRules) &&
                MODEL_KEYS.isBinding in general_inputs[paramkey]?.value && general_inputs[paramkey]?.value[MODEL_KEYS.isBinding] &&
                general_inputs[paramkey]?.value[VALUE].startsWith(ALIAS_START)
            ) {
                delete general_inputs[paramkey][MODEL_KEYS.Errors];
                const validatableObj = { ...general_inputs[paramkey]?.value };
                validatableObj.value = resolveAliases(validatableObj.value, selectedNode.InputMetadata, SOURCEVALUE)
                let errors = getValidationRuleErrors(
                    validatableObj,
                    isVectorValidationRequired,
                    false
                );
                if (errors?.length) {
                    general_inputs[paramkey][MODEL_KEYS.Errors] = [...errors];
                    inserted_Value['Arrester_Table'][MODEL_KEYS.Errors] = [ ERRORS_MESSAGES['InvalidInputArrester']]
                    if (!hasAnyError) {
                        hasAnyError = true;
                    }
                }
            }
           }
        }
        let sipl_lipl_inputs = NodeObj?.sipl_and_lipl_inputs;
        for (const paramkey in sipl_lipl_inputs) {
          if(typeof sipl_lipl_inputs[paramkey] === OBJECT ){
            if (
                sipl_lipl_inputs[paramkey]?.value?.hasOwnProperty(MODEL_KEYS.ValidationRules) &&
                MODEL_KEYS.isBinding in sipl_lipl_inputs[paramkey]?.value && sipl_lipl_inputs[paramkey]?.value[MODEL_KEYS.isBinding] &&
                sipl_lipl_inputs[paramkey]?.value[VALUE].startsWith(ALIAS_START)
            ) {
                delete sipl_lipl_inputs[paramkey][MODEL_KEYS.Errors];
                const validatableObj = { ...sipl_lipl_inputs[paramkey]?.value };
                validatableObj.value = resolveAliases(validatableObj.value, selectedNode.InputMetadata, SOURCEVALUE)
                let errors = getValidationRuleErrors(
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
            if(sipl_lipl_inputs[paramkey]?.value?.hasOwnProperty(MODEL_KEYS.rules) && sipl_lipl_inputs[paramkey]?.value?.rules?.length){
              const resolvedValue = resolveAliases(sipl_lipl_inputs[paramkey]?.value?.value, selectedNode.InputMetadata, SOURCEVALUE)
              loopingOverRules(sipl_lipl_inputs[paramkey]?.value?.rules, NodeObj, selectedNode.InputMetadata, resolvedValue)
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
                paramObj[paramkey]?.isEnabled &&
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
    if (prop?.isBinding && prop?.value?.toString()?.startsWith(ALIAS_START)) {
      const resolvedValue = resolveAliases(
        prop.value,
        selectedNode.InputMetadata,
        SOURCEVALUE
      );
      prop.value = convertBindingValueToString(resolvedValue);
    }
    const stringValue = convertVectorArrayToString(prop?.value);
    if (isEligibleVectorProperty(prop, selectedNode)) {
        const isVectorSizeNOTValid = isVectorSizeValid(stringValue);
        if (isVectorSizeNOTValid) {
            isVectorSizeErrorFound = true;
        }
    }
    return isVectorSizeErrorFound;
}

export const anyParameterHasErrors = (NodeObj) => {
    for (const key in NodeObj) {
        if (NodeObj[key]?.type === MODEL_KEYS.Group) {
            const groupObj = NodeObj[key];
            for (const pkey in groupObj) {
                const paramObj = groupObj[pkey];
                if (paramObj?.type === MODEL_KEYS.Parameter) {
                    for (const vkey in paramObj) {
                        if (paramObj.hasOwnProperty(MODEL_KEYS.Errors)) {
                            return true;
                        }
                    }
                }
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
    if (prop?.isBinding && prop?.value?.toString()?.startsWith(ALIAS_START)) {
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
    let coma = hasCommaOrSemiColon(prop.value)
    return (enable && type && entry && coma)
}

export const updateVectorSizeValidationError = (InputGroups, selectedNode) => {
    Object.entries(InputGroups)
        .filter(([_, groupItem]) => groupItem.type === MODEL_KEYS.Group)
        .forEach(([_, groupItem]) => {
            return Object.entries(groupItem)
                .filter(([_, paramItem]) =>
                    paramItem.type === MODEL_KEYS.Parameter)
                .forEach(([_, paramItem]) => {
                    return Object.entries(paramItem)
                        .filter(([_, propItem]) =>
                            propItem.type === MODEL_KEYS.Property
                            && propItem.ui_type === MODEL_KEYS.TextBox
                            && propItem.isEnabled
                            && isEligibleVectorProperty(propItem, selectedNode))
                        .forEach((prop) => {
                            if (paramItem.hasOwnProperty(MODEL_KEYS.Errors))
                                paramItem[MODEL_KEYS.Errors] = [...paramItem[MODEL_KEYS.Errors], ERRORS_MESSAGES['DimensionMismatch']]
                            else
                                paramItem[MODEL_KEYS.Errors] = [ERRORS_MESSAGES['DimensionMismatch']]
                        })
                })
        })
}

export const handleErrors = (paramObject, valueKey, selectedNode, parameterKey, initParamObject) => {
    let errors;
    if(selectedNode?.nodeDetails){
        const isAggregator = selectedNode?.nodeDetails?.data?.taskType?.toString() === AGGREGATOR[1];
    const hasAnyDimensionErrors =
        paramObject?.hasOwnProperty(MODEL_KEYS.Errors) &&
        paramObject[MODEL_KEYS.Errors].includes(
            ERRORS_MESSAGES["DimensionMismatch"]
        );

    const validatableObj = { ...paramObject[valueKey], value: initParamObject.value, isBinding: initParamObject.isBinding, isFormulaGenerated: initParamObject.isFormulaGenerated};
    if (validatableObj?.isBinding) {
        validatableObj.value = resolveAliases(initParamObject.value, selectedNode.InputMetadata, SOURCEVALUE)
    }
    if (validatableObj?.isFormulaGenerated){
        validatableObj.value = parseInt(selectedNode?.InputMetadata?.formulas[parameterKey]?.value)
    }

    if(selectedNode?.nodeDetails?.data?.taskId === MMT_TASKID){
        let valueObject = {...paramObject[VALUE]};
        if(valueObject?.isBinding){
            valueObject.value = resolveAliases(initParamObject.value, selectedNode.InputMetadata, SOURCEVALUE);
        }
        errors = getValidationRuleErrorsForMMT(
            valueObject, {...paramObject[MODEL_KEYS.TolPctMax], value: initParamObject.tolPctMax}, {...paramObject[MODEL_KEYS.TolPctMin], value: initParamObject.tolPctMin}, 

        );
    }else{
        errors = getValidationRuleErrors(
            validatableObj,
            selectedNode.isVectorValidationRequired,
            isAggregator
        );
    }
    if (hasAnyDimensionErrors) {
        errors = [...errors, ERRORS_MESSAGES["DimensionMismatch"]];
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

export const updateObjectValue = (object, newValue, path, inputMetaData, valueObject) => {
  const stack = path.split(".");  
  const [,value,parameter] = path.split(".").reverse();
  const isEnabled = path?.toLowerCase()?.endsWith("isenabled");
  const valueKey = `${parameter}.${value}`
  while (stack.length > 1) {
    let key = stack.shift();
    object = object[key];
    if (newValue === false && object?.value?.ui_type === TEXTBOX && isEnabled ) {
      delete object?.errors;
      updateObjectValue(valueObject, "", valueKey, inputMetaData, valueObject);
    }
  }
  let last_key = stack.shift();
  object[last_key] = newValue;
  if(newValue === "") {
    delete object?.isBinding
    delete object?.isVectorGenerated
    delete object?.isFormulaGenerated
  }
};

/**
 * Perform Conditional rendering
 */
export const conditionalRenderingFunction = (item, updateObj, result, inputMetaData, valueObject) => {
  if(item?.toLowerCase()?.endsWith("isenabled") || item?.toLowerCase()?.endsWith("isrequired")){
    updateObjectValue(updateObj, result, item, inputMetaData, valueObject);
  } else {
    updateObjectValue(valueObject, result, item, inputMetaData, valueObject);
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

export const generateQuery = (selectedNode,allNodes,) => {
  let query = ""
  let arresterNodes = [];
  if(AC_DC_ARRESTOR_TASKIDS.includes(selectedNode?.data?.taskId)){
      arresterNodes = allNodes?.filter((node)=>{
          if(node.type === "task" && node.data?.taskId === selectedNode?.data?.taskId && node.id !== selectedNode?.data?.id)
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
        alias_name:in_jsonb(path: "arrester_info.AliasName.value.value")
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
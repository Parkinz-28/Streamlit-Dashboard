import { hasCommaOrSemiColon, getValidationRuleErrors, getValidationRuleErrorsForMMT } from "@core/utilities/dataModelUtilities";
import { TSEMODEL_KEYS, EMPTY_VALUE, SOURCENODEID, OBJECT, modelKeys, FLOAT, COMPLEX, ERRORS_MESSAGES, ALIAS_START, AGGREGATOR, SOURCEVALUE, MMT_TASKID, VALUE, EMPTY_VAL, CHECKBOX, TEXTBOX, AC_DC_ARRESTOR_TASKIDS, MANDATORY_PARAMETER_ARRESTER, ORDER, ARRESTER_INFO, ALIAS_NAME } from '@core/constants';
import { isVectorSizeValid, resetRowsandColumns} from "@core/utilities/vectorValidation";
import { convertBindingValueToString, convertVectorArrayToString, hasAnEntry } from '@core/utilities/misc';
import { resolveAliases, isSourceNodeAvailable } from "../../vectorGenerator/vectorGeneratorUtil";
import jsonLogic from "json-logic-js-enhanced";
import { taskExecutionStatus } from "@core/enums";

export const updateAllParameterErrors = (NodeObj, isVectorValidationRequired, selectedNode, Nodes, aliasError) => {
    if(selectedNode?.nodeDetails){
        let hasAnyError = false;
        let isVectorSizeErrorFound = false;
        const isAggregator = selectedNode?.nodeDetails?.data?.taskType?.toString() === AGGREGATOR[1];
        resetRowsandColumns();
        for (const key in NodeObj) {
            if (NodeObj[key]?.type === modelKeys.Group) {
                const groupObj = NodeObj[key];
                for (const pkey in groupObj) {
                    const paramObj = groupObj[pkey];
                    if (paramObj?.type === modelKeys.Parameter && selectedNode?.nodeDetails?.data?.taskId !== MMT_TASKID) {
                        for (const paramkey in paramObj) {
                            if (typeof paramObj[paramkey] === OBJECT && !Array.isArray(paramObj[paramkey])) {
                                if (
                                    paramObj[paramkey]?.isEnabled &&
                                    paramObj[paramkey].hasOwnProperty(modelKeys.ValidationRules)
                                ) {
                                    const validatableObj = { ...paramObj[paramkey] };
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
                                        paramObj[modelKeys.Errors] = [...errors];
                                        if (!hasAnyError) {
                                            hasAnyError = true;
                                        }
                                    } else {
                                        delete paramObj[modelKeys.Errors];
                                    }
                                }
                            }
                        }
                    }
                    if (
                      paramObj?.type === modelKeys.Parameter &&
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
                        { ...paramObj[modelKeys.TolPctMax] },
                        { ...paramObj[modelKeys.TolPctMin] }
                      );
                      if (errors?.length) {
                        paramObj[modelKeys.Errors] = [...errors];
                        if (!hasAnyError) {
                          hasAnyError = true;
                        }
                      } else {
                        delete paramObj[modelKeys.Errors];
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

export const updateBindingErrors = (NodeObj, isVectorValidationRequired,selectedNode, Nodes) => {
    if (selectedNode?.nodeDetails && (!AC_DC_ARRESTOR_TASKIDS.includes(selectedNode?.nodeDetails?.data?.taskId))){
        const isAggregator = selectedNode?.nodeDetails?.data?.taskType?.toString() === AGGREGATOR[1];
        let hasAnyError = false;
        for (const key in NodeObj) {
            if (NodeObj[key]?.type === modelKeys.Group) {
                const groupObj = NodeObj[key];
                for (const pkey in groupObj) {
                    const paramObj = groupObj[pkey];
                    if (paramObj?.type === modelKeys.Parameter) {
                        for (const paramkey in paramObj) {
                            if (typeof paramObj[paramkey] === OBJECT && !Array.isArray(paramObj[paramkey])) {
                                if (
                                    paramObj[paramkey]?.isEnabled &&
                                    "isBinding" in paramObj[paramkey] && paramObj[paramkey]["isBinding"] &&
                                    paramObj[paramkey][VALUE].startsWith(ALIAS_START)
                                ) {
                                  if(paramObj[paramkey].hasOwnProperty(modelKeys.ValidationRules)){
                                    delete paramObj[modelKeys.Errors];
                                    const validatableObj = { ...paramObj[paramkey] };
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
                                        paramObj[modelKeys.Errors] = [...errors];
                                        if (!hasAnyError) {
                                            hasAnyError = true;
                                        }
                                    }
                                  }
                                  if(paramObj[paramkey].hasOwnProperty(modelKeys.rules) && paramObj[paramkey].rules?.length){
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
                general_inputs[paramkey]?.value.hasOwnProperty(modelKeys.ValidationRules) &&
                modelKeys.isBinding in general_inputs[paramkey]?.value && general_inputs[paramkey]?.value[modelKeys.isBinding] &&
                general_inputs[paramkey]?.value[VALUE].startsWith(ALIAS_START)
            ) {
                delete general_inputs[paramkey][modelKeys.Errors];
                const validatableObj = { ...general_inputs[paramkey]?.value };
                validatableObj.value = resolveAliases(validatableObj.value, selectedNode.InputMetadata, SOURCEVALUE)
                let errors = getValidationRuleErrors(
                    validatableObj,
                    isVectorValidationRequired,
                    false
                );
                if (errors?.length) {
                    general_inputs[paramkey][modelKeys.Errors] = [...errors];
                    inserted_Value['Arrester_Table'][modelKeys.Errors] = [ ERRORS_MESSAGES['InvalidInputArrester']]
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
                sipl_lipl_inputs[paramkey]?.value?.hasOwnProperty(modelKeys.ValidationRules) &&
                modelKeys.isBinding in sipl_lipl_inputs[paramkey]?.value && sipl_lipl_inputs[paramkey]?.value[modelKeys.isBinding] &&
                sipl_lipl_inputs[paramkey]?.value[VALUE].startsWith(ALIAS_START)
            ) {
                delete sipl_lipl_inputs[paramkey][modelKeys.Errors];
                const validatableObj = { ...sipl_lipl_inputs[paramkey]?.value };
                validatableObj.value = resolveAliases(validatableObj.value, selectedNode.InputMetadata, SOURCEVALUE)
                let errors = getValidationRuleErrors(
                    validatableObj,
                    isVectorValidationRequired,
                    false
                );
                if (errors?.length) {
                    sipl_lipl_inputs[paramkey][modelKeys.Errors] = [...errors];
                    if (!hasAnyError) {
                        hasAnyError = true;
                    }
                }
            }
            if(sipl_lipl_inputs[paramkey]?.value?.hasOwnProperty(modelKeys.rules) && sipl_lipl_inputs[paramkey]?.value?.rules?.length){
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
    if (NodeObj[key]?.type === modelKeys.Group) {
      const groupObj = NodeObj[key];
      for (const pkey in groupObj) {
        const paramObj = groupObj[pkey];
        if (paramObj?.type === modelKeys.Parameter) {
          for (const paramkey in paramObj) {
            if (
              typeof paramObj[paramkey] === OBJECT &&
              !Array.isArray(paramObj[paramkey])
            ) {
              if (
                paramObj[paramkey]?.isEnabled &&
                paramObj[paramkey].hasOwnProperty(modelKeys.ValidationRules)
              ) {
                if (paramObj[modelKeys.Errors]) {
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
        if (NodeObj[key]?.type === modelKeys.Group) {
            const groupObj = NodeObj[key];
            for (const pkey in groupObj) {
                const paramObj = groupObj[pkey];
                if (paramObj?.type === modelKeys.Parameter) {
                    for (const vkey in paramObj) {
                        if (paramObj.hasOwnProperty(modelKeys.Errors)) {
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
    const [firstKey, ...remainingKeys] = path.split('.')
    return {
        ...model,
        [firstKey]: remainingKeys.length
            ? setModelPathValue(model[firstKey], remainingKeys.join('.'), newValue)
            : newValue
    }
}

export const setModelPathValueDirectly = (model, path, newValue) => {
    const [firstKey, ...remainingKeys] = path.split('.')
    if(remainingKeys.length === 0){
      model[firstKey] = newValue
      return;
    }
    else{
      setModelPathValue(model[firstKey], remainingKeys.join('.'), newValue)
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



export const reOrderObjects = (obj, deletedOrderNumber) => {
  Object.keys(obj).map((key) => {
    if (typeof obj[key] === OBJECT && obj[key].hasOwnProperty(ORDER) && obj[key].order >= deletedOrderNumber ) {
      const constantPart = key.split('-')[1];
      const orderNumber = obj[key].order - 1;
      const newKey = `${orderNumber}-${constantPart}`;
      obj[newKey] = {
        ...obj[key],
        order: orderNumber
      }
      if (key !== newKey) {
        delete obj[key];
      }
    }
    return key;
  })
  return obj;
}

export const getValueByPath = (model, path) => {
  return path?.split('.')
  .reduce((acc,key) => (acc?.[key] !== undefined) ? acc[key] : undefined, model)
}

const getMaturityPath = (path, selectedIndex) => {
  const { MATURITYDAT } = TSEMODEL_KEYS;

  const maturitydatKey = MATURITYDAT;
  const arr = path.split('.');
  if (arr.length < 2) return arr;
  const newArray = [...arr];
  newArray[newArray.length - 2] = selectedIndex === undefined ? maturitydatKey : `${selectedIndex}-${maturitydatKey}`;
  return newArray.join('.');
};

const enableAllControls = (model) => {
  if (typeof model !== OBJECT || model === null) return model;
  for (const key in model) {
    if (model.hasOwnProperty(key)) {
      if (key === modelKeys.isEnabled && model[key] === false) {
        model[key] = true;
      } else {
        //model[key] = enableAllControls(model[key]);
      }
    }
  }
  return model;
};

const checkOutdoorTempConditions = (model) => {
  const { OUTDOOR, OUTDOOR_PARAMETERS,DEFAULT_VALUE} = TSEMODEL_KEYS;
  const [maxi_temp, maxi_24h_avg_temp, mini_temp] = OUTDOOR_PARAMETERS;
  for (let key of OUTDOOR_PARAMETERS) {
      const userValue = model[OUTDOOR][key][VALUE][VALUE];
      const defaultValue = model[OUTDOOR][key][VALUE][DEFAULT_VALUE];
      if (userValue === '') {
          return [false, false];
      } switch (key) {
          case maxi_temp: 
          case maxi_24h_avg_temp: if (+userValue > defaultValue) {
              return [true, false];
          } break;
          case mini_temp: if (+userValue < defaultValue) {
              return [true, false];
          } break;
      }
  } return [true, true];
};

const handleOutdoorConditions = (model,path) => {
  const { OUTDOOR_PARAMETERS, INDOOR, MAIN_CIRCUIT, INDOOR_ENV_TYPE, INDOOR_ENV_TYPEDAT, ROOM_HALL, ACTIONS_ADD_ENABLED } = TSEMODEL_KEYS;
  const [isOutDoorTempConditionsHasEntries] = checkOutdoorTempConditions(model);
  if (OUTDOOR_PARAMETERS.some((value) => path.includes(value))) {
      model = setModelPathValue(model, `${INDOOR}.${ACTIONS_ADD_ENABLED}`, isOutDoorTempConditionsHasEntries);
      if (isOutDoorTempConditionsHasEntries) {
          const selectedIndex = 1;
          if (selectedIndex) {
              let envtype = model[INDOOR][`${selectedIndex}-${ROOM_HALL}`][`${selectedIndex}-${MAIN_CIRCUIT}`][`${selectedIndex}-${INDOOR_ENV_TYPE}`][`${selectedIndex}-${INDOOR_ENV_TYPEDAT}`];
              if (envtype[modelKeys.isEnabled] === false && envtype[VALUE] === EMPTY_VALUE) {
                  envtype[modelKeys.isEnabled] = true;
              }
          }
      }
  }
  return model;
};

const handleEnvTypeDropdownChange = (model,path,defaultValues) => {
  const {INDOOR, MAIN_CIRCUIT, INDOOR_ENV_TYPE, INDOOR_ENV_TYPEDAT, ROOM_HALL, ROOM_HALL_NAME, ROOM_HALL_NAMEDAT, CUSTOM } = TSEMODEL_KEYS;

  if (path.includes(INDOOR_ENV_TYPE)) {
      const selectedIndex = path.split('.').map((part) => part.split('-')[0]).find((res) => !isNaN(Number(res)));
      let mainCircuit = model[INDOOR][`${selectedIndex}-${ROOM_HALL}`][`${selectedIndex}-${MAIN_CIRCUIT}`];
      let envtype = mainCircuit[`${selectedIndex}-${INDOOR_ENV_TYPE}`][`${selectedIndex}-${INDOOR_ENV_TYPEDAT}`];
      let room = mainCircuit[`${selectedIndex}-${ROOM_HALL_NAME}`][`${selectedIndex}-${ROOM_HALL_NAMEDAT}`];
      if (selectedIndex) {
          // envtype[modelKeys.isEnabled] = false;
          // room[modelKeys.isEnabled] = true;
          const halls = defaultValues.find((dv) => dv.env === envtype[VALUE])?.halls;
          const selectedHalls = getRoomNamesRecursive(model[INDOOR]);
          const filteredHalls = halls.map((hall) => hall.hallName).filter((name) => !selectedHalls.includes(name));
          room.options = [...filteredHalls, CUSTOM];
      }
  }
  return model;
};

const updateDefaultValues = (selectedIndex, paramDefaults, mainCircuit, roomCondition) => {
  const { MATURITYDAT, BASE } = TSEMODEL_KEYS;
  for (const key in paramDefaults) {
    if (paramDefaults.hasOwnProperty(key) && mainCircuit.hasOwnProperty(key)) {
      mainCircuit[key][VALUE][VALUE] = paramDefaults[key];
      if (paramDefaults[key].length && mainCircuit[key].hasOwnProperty(`${selectedIndex}-${MATURITYDAT}`))
        mainCircuit[key][`${selectedIndex}-${MATURITYDAT}`][VALUE] = BASE;
    }
    if (paramDefaults.hasOwnProperty(key) && roomCondition.hasOwnProperty(key)) {
      roomCondition[key][VALUE][VALUE] = paramDefaults[key];
      if (paramDefaults[key].length && roomCondition[key].hasOwnProperty(`${selectedIndex}-${MATURITYDAT}`))
        roomCondition[key][`${selectedIndex}-${MATURITYDAT}`][VALUE] = BASE;
    }
  }
}

const handleRoomNameChange = (model,path,defaultValues) => {
  const { INDOOR, MAIN_CIRCUIT, INDOOR_ENV_TYPE, INDOOR_ENV_TYPEDAT, ROOM_HALL, ROOM_HALL_NAME, ROOM_HALL_NAMEDAT, ROOM_HALL_CONDITION, CUSTOM_ROOM_HALL_NAME, CUSTOM } = TSEMODEL_KEYS;
 
  if (path.includes(ROOM_HALL_NAMEDAT)) {
    const [isOutDoorTempConditionsMet] = checkOutdoorTempConditions(model).reverse();
      const selectedIndex = path.split('.').map((part) => part.split('-')[0]).find((res) => !isNaN(Number(res)));
      let mainCircuit = model[INDOOR][`${selectedIndex}-${ROOM_HALL}`][`${selectedIndex}-${MAIN_CIRCUIT}`];
      let roomCondition = model[INDOOR][`${selectedIndex}-${ROOM_HALL}`][`${selectedIndex}-${ROOM_HALL_CONDITION}`];
      let envtype = mainCircuit[`${selectedIndex}-${INDOOR_ENV_TYPE}`][`${selectedIndex}-${INDOOR_ENV_TYPEDAT}`];
      let room = mainCircuit[`${selectedIndex}-${ROOM_HALL_NAME}`][`${selectedIndex}-${ROOM_HALL_NAMEDAT}`];
      // enableAllControls(mainCircuit);
      // enableAllControls(roomCondition);
      if (isOutDoorTempConditionsMet) {
          const paramDefaults = defaultValues.find((dv) => dv.env === envtype?.value)?.halls?.find((hname) => hname.hallName === room?.value)?.params;
          if (paramDefaults) {
              Object.keys(paramDefaults).forEach((key) => {
                  const newkey = `${selectedIndex}-${key}`;
                  paramDefaults[newkey] = paramDefaults[key];
                  delete paramDefaults[key];
                  if(paramDefaults[newkey].length > 0){
                    handleValueChange(model, path)
                  }
              });
              // enableAllControls(mainCircuit);
              // enableAllControls(roomCondition);
              updateDefaultValues(selectedIndex,paramDefaults,mainCircuit, roomCondition)
          }
      } 
      // room.isEnabled = false;
      // envtype[modelKeys.isEnabled] = false;
      // mainCircuit[`${selectedIndex}-${CUSTOM_ROOM_HALL_NAME}`][VALUE].isEnabled = room[VALUE] === CUSTOM;
      // mainCircuit[`${selectedIndex}-${CUSTOM_ROOM_HALL_NAME}`][VALUE][VALUE] = EMPTY_VALUE;
  }
  return model;
};

const handleValueChange = (model,path) => {
  const { PRELIMINARY, BASE, INDOOR  } = TSEMODEL_KEYS;

  if (path.endsWith(`${VALUE}.${VALUE}`) && path.includes(INDOOR)) {
      const selectedIndex = path.split('.').map((part) => part.split('-')[0]).find((res) => !isNaN(Number(res)));
      const maturitypaths = getMaturityPath(path, selectedIndex);
      const maturityValue = getValueByPath(model, maturitypaths);
      const userValue = getValueByPath(model, path);
      if (userValue?.length > 0 && maturityValue === PRELIMINARY) {
          model = setModelPathValue(model, maturitypaths, BASE);
      }
  }
  return model;
};

export const handleTSERules = (model, path, defaultValues) => {
  // model = handleOutdoorConditions(model, path);
  model = handleEnvTypeDropdownChange(model, path, defaultValues);
  model = handleRoomNameChange(model, path, defaultValues);
  return model;
}

export const getRoomNamesRecursive = (obj,result=[]) => {
  for(const key in obj){
    if(typeof obj[key] === OBJECT){
      const regexPattern = new RegExp(`^\\d+-${TSEMODEL_KEYS.ROOM_HALL_NAMEDAT}`)
      if(regexPattern.test(key)){
                if(obj[key].value !== ""){
          result.push(obj[key].value)
        }
      }
      else{
        getRoomNamesRecursive(obj[key],result)
      }
    }
  }
  return result;
}

export const DisableAllParameters = (obj) => {
    for (const key in obj) {
        if (obj[key]?.type === modelKeys.Group) {
            DisableAllParameters(obj[key]);
        }
        if (obj[key]?.type === modelKeys.Parameter) {
            for (const pkey in obj[key]) {
                if (
                    typeof obj[key][pkey] === OBJECT &&
                    !Array.isArray(obj[key][pkey])
                ) {
                    if (obj[key][pkey].hasOwnProperty(modelKeys.isEnabled)) {
                        obj[key][pkey][modelKeys.isEnabled] = false;
                    }
                }
            }
        }
    }
    return obj;
};

const isEnabledTextBox = (prop) => {
    return prop?.ui_type === modelKeys.TextBox && prop.isEnabled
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
        .filter(([_, groupItem]) => groupItem.type === modelKeys.Group)
        .forEach(([_, groupItem]) => {
            return Object.entries(groupItem)
                .filter(([_, paramItem]) =>
                    paramItem.type === modelKeys.Parameter)
                .forEach(([_, paramItem]) => {
                    return Object.entries(paramItem)
                        .filter(([_, propItem]) =>
                            propItem.type === modelKeys.Property
                            && propItem.ui_type === modelKeys.TextBox
                            && propItem.isEnabled
                            && isEligibleVectorProperty(propItem, selectedNode))
                        .forEach((prop) => {
                            if (paramItem.hasOwnProperty(modelKeys.Errors))
                                paramItem[modelKeys.Errors] = [...paramItem[modelKeys.Errors], ERRORS_MESSAGES['DimensionMismatch']]
                            else
                                paramItem[modelKeys.Errors] = [ERRORS_MESSAGES['DimensionMismatch']]
                        })
                })
        })
}

export const handleTSEErrors = (selectedNode, keyPath) => {
  let errors;
  if (selectedNode?.nodeDetails) {
    const [_,...objPaths] = keyPath?.split('.').reverse();
    const paramObject = getValueByPath(selectedNode.Input.Input_jsonb,objPaths.reverse().join('.'))
    errors = getValidationRuleErrors(
      paramObject,
      selectedNode.isVectorValidationRequired,
      false
    );

    if (errors?.length) {
      paramObject["errors"] = [...errors];
      selectedNode.Input.isInputsHasAnyValidationErrors = true;
    } else {
      delete paramObject[modelKeys.Errors];
      if (
        !anyParameterHasErrors(selectedNode.Input.Input_jsonb)
      ) {
        selectedNode.Input.isInputsHasAnyValidationErrors = false;
      }
    }
  }
}

export const handleErrors = (paramObject, valueKey, selectedNode, parameterKey) => {
    let errors;
    if(selectedNode?.nodeDetails){
        const isAggregator = selectedNode?.nodeDetails?.data?.taskType?.toString() === AGGREGATOR[1];
    const hasAnyDimensionErrors =
        paramObject?.hasOwnProperty(modelKeys.Errors) &&
        paramObject[modelKeys.Errors].includes(
            ERRORS_MESSAGES["DimensionMismatch"]
        );

    const validatableObj = { ...paramObject[valueKey] };
    if (validatableObj?.isBinding) {
        validatableObj.value = resolveAliases(paramObject[valueKey]?.value, selectedNode.InputMetadata, SOURCEVALUE)
    }
    if (validatableObj?.isFormulaGenerated){
        validatableObj.value = parseInt(selectedNode?.InputMetadata?.formulas[parameterKey]?.value)
    }

    if(selectedNode?.nodeDetails?.data?.taskId === MMT_TASKID){
        let valueObject = {...paramObject[VALUE]};
        if(valueObject?.isBinding){
            valueObject.value = resolveAliases(paramObject[VALUE]?.value, selectedNode.InputMetadata, SOURCEVALUE);
        }
        errors = getValidationRuleErrorsForMMT(
            valueObject, {...paramObject[modelKeys.TolPctMax]}, {...paramObject[modelKeys.TolPctMin]}, 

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
        delete paramObject[modelKeys.Errors];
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
export const updateObjectValue = (object, newValue, path) => {
  var stack = path.split('.');
  while(stack.length>1){
    object = object[stack.shift()];
  }
  object[stack.shift()] = newValue;
}

export const deleteKeyPath = (object, path) => {
  var stack = path.split('.');
  while(stack.length>1){
    object = object[stack.shift()];
  }
  delete object[stack.shift()];
}
export const deleteKeyFromPath = (obj, path,shouldReOrder) => {

  deleteKeyPath(obj,path)
  if(shouldReOrder){
    reOrderObjects(currentObj, deletedOrderNumber)
  }

  return obj;
}
/**
 * Perform Conditional rendering
 */
export const conditionalRenderingFunction = (item, updateObj, result, inputMetaData) => {
  const [groupKey, parameterKey, valueKey, updatedKey, ...restValues] = item.split(".");
  if (item.match(/\./g).length === 3) {
    const propertyObject = updateObj[groupKey][parameterKey][valueKey];
    propertyObject[updatedKey] = result;
    if (!result && propertyObject.ui_type === TEXTBOX) {
      propertyObject.value = "";
      propertyObject[modelKeys.isBinding] = false;
      delete updateObj[groupKey][parameterKey].errors;
    }
    if (!result && propertyObject.ui_type === CHECKBOX) {
      propertyObject.value = false;
      if (propertyObject?.rules?.length) {
        loopingOverRules(propertyObject?.rules, updateObj, inputMetaData, false);
      }
    }
  } else {
    //updateObj['indoor_equipment_station']['1-room_hall']['1-main_circuit_condition']['1-indoor_env_type']['1-indoor_env_typedat']['isEnabled']= result;
    updateObjectValue(updateObj,result,item);
    // const propertyObject = getValueByPath(updateObj, item);
    // // Int his we are getting only value
    // // we need to update the result to particular path
    // if (propertyObject.hasOwnProperty('validation_rules')) {
    //   propertyObject.validation_rules[0].condition.IsRequired = result;
    // }
  }
};

 export const resolveInput = (inputObject, inputMetaData) => {
   const object = { ...inputObject };
   for (const gKey in object) {
     if (object[gKey]?.type === modelKeys.Group) {
       for (const pKey in object[gKey]) {
         if (object[gKey][pKey]?.type === modelKeys.Parameter) {
           const parameterObject = object[gKey][pKey];
           if (parameterObject?.value?.[modelKeys.isBinding]) {
             const resolvedBindingValue = resolveAliases(parameterObject?.value?.value, inputMetaData, "sourceValue");
             if (resolvedBindingValue === EMPTY_VAL) {
               parameterObject.value.value = "";
             } else {
               parameterObject.value.value = resolvedBindingValue;
             }
           }
           if (parameterObject?.value?.[modelKeys.isFormulaGenerated]) {
             parameterObject.value.value = inputMetaData.formulas[pKey].value === "null" || inputMetaData.formulas[pKey].value === "" || inputMetaData.formulas[pKey].value === null  ? null : inputMetaData.formulas[pKey].value;
           }
         }
       }
     }
   }
   return object;
 };

 export const loopingOverRules = (rules, inputObject, inputMetaData, value) => {
  rules?.forEach((rule) => {
    rule?.target?.map((item) => {
      let result = ''
      if(modelKeys.useMultipleParameters in rule){
        const resolvedInput = resolveInput(JSON.parse(JSON.stringify(inputObject)), inputMetaData);
        result = jsonLogic.apply(rule?.condition, resolvedInput);
      } else {
        result = jsonLogic.apply(rule?.condition, { value: value });
      }
      conditionalRenderingFunction(item, inputObject, result, inputMetaData);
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
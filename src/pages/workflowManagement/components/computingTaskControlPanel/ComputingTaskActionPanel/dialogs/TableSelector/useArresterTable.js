import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useMsal } from "@azure/msal-react";
import { useLazyQuery } from "@apollo/client";

import {
  addArresterTableRecord,
  setArresterErrorMessage,
  setCurrentParamErrors,
  setCurrentSharingParams,
  setGenerateArresterData,
  setInsertValueButtonDisable,
  setIsDirtyArresterTable,
  updateArresterInputValue,
  updateCurrentSharingParams,
  updateSiplandLiplParams,
  setToggleTableArresterWindow,
  resetGeneralData,
  setRemoveErrorMessage,
  updateControlPanelData,
  setInitialGeneralData,
  setIsLoading,
  setTempModelData,
} from "pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { getArresterData } from "core/services/executionService/ArresterUtils";
import { getToken } from "core/services/authService/authService";
import { pythonUtilityApiRequest } from "core/services/authService/authConfig";
import { getValidationRuleErrors } from "core/utilities/dataModelUtilities";
import { GENERAL_INPUTS, ALIASES, MCP_CALC_TASKIDS, TASK, EMPTY_VAL, IS_ERROR_MESSAGE, OBJECT, VALUE} from "core/constants.js";
import {
  flattenJSON,
  getFilterdData,
  processObjectToArray,
} from "core/utilities/arresterTableUtilities";
import { setControlPanelStatus } from "pages/workflowManagement/useWorkspaceManagementSlice";
import { addBindingToMetaData, getAliasesData } from "pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { resolveAlias } from "pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import {taskNodeTypes, taskExecutionStatus } from "core/enums";
import { deleteAlieseJsonData} from "core/utilities/updateBindingDataUtilities";
import { GET_TASK_VALUE_BASED_ON_TASKID } from "core/services/dataService/workSpace/queries";
import useSnackBarService from "core/utilities/useSnackBarService";
import { AC_DC_ARRESTOR_GROUP_IDS, AC_ARRESTER_PARAMS, DC_ARRESTER_PARAMS } from "core/constants.js"; 

const useArresterTable = (props) => {
  const { displayErrorSnackBar } = useSnackBarService();
  const { instance } = useMsal();
  const [showArresterTable, setShowArresterTable] = useState(false);
  const [openDataBindingPopup, setOpenDataBindingPopup] = useState(false);
  const [unitValue, setUnitValue] = useState([]);
  const [sourceNodeName, setSourceNodeName] = useState("");
  const [bindingItemData, setBindingItemData] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [boundedPath, setBoundedPath] = useState({});
  const [openNavigateConfirmationDialog, setNavigateOpenConfirmationDialog] = useState(false);
  const [bindingItem, setBindingItem] = useState(null);
  const [taskParamValue, setTaskParamValue] = useState();
  const [getTaskValueBasedOnTaskId] = useLazyQuery(GET_TASK_VALUE_BASED_ON_TASKID, { fetchPolicy: 'no-cache' });
  let filter = [];
  const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);

  const selectedArresterTableRecord = useSelector(
    (store) => store.arresterTableStore.selectedArresterTableRecord
  );
  const isDirtyArresterTable = useSelector(
    (store) => store.arresterTableStore.isDirtyArresterTable
  );

  const controlPanelData = useSelector(
    (store) => store.arresterTableStore.controlPanelData
  );
  const arrestInputJSON = controlPanelData?.input?.general_inputs

  const siplandliplinputs = controlPanelData?.input?.sipl_and_lipl_inputs

  const currentSharingParam = useSelector(
    (store) => store.arresterTableStore.currentSharingParam
  );
  const isLoading = useSelector((store) => store.arresterTableStore.isLoading);

  const currentStatus = useSelector(
    (store) => store.arresterTableStore.currentStatus
  );
  const tempModelData = useSelector(
    (store) => store.arresterTableStore.tempModelData
  );
  
  useEffect(() => {
    getTaskValueBasedOnTaskId({ variables: { taskid: props?.taskID } }).then((res) => {
      setTaskParamValue(res?.data?.task[0]);
    });
  }, [])

  const dispatch = useDispatch();
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [showCurrentSharing, setShowCurrentSharing] = useState(false);
  const [energyFactor, setEnergyFactor] = useState("");
  const nodeSuggestions = [];
  
  props?.nodes?.forEach((arr) => {
    if ((arr.type === TASK.toLowerCase() || arr.type === taskNodeTypes.integrator) && !arr.selected && MCP_CALC_TASKIDS.includes(arr?.data?.taskId)) {
      nodeSuggestions.push(arr);
    }
  });
  let errorParamKey = [];
  var parameters = processObjectToArray(arrestInputJSON);
  //This function is to check validation of each parameter in the First Table Arrester
  const checkValidationRules = (item, index) => {
    let errors = getValidationRuleErrors(item);
    if (errors && errors.length > 0) {
      dispatch(
        setArresterErrorMessage({ object: parameters[index], isError: errors })
      );
      errorParamKey.push(parameters[index]?.groupKey);
    } else if (parameters[index].hasOwnProperty(IS_ERROR_MESSAGE) && parameters[index]?.isErrorMessages.length > 0) {
      let errorIndex = errorParamKey.indexOf(parameters[index]?.groupKey);
      errorParamKey.splice(errorIndex, 1);
      dispatch(setRemoveErrorMessage({ object: parameters[index] }));
    }
  };

  const checkAllErrors = () => {
    Object.entries(arrestInputJSON).map((paramObj) => {
      const [key, value] = paramObj;
      let errors = [];
      if (typeof value === OBJECT) {
        if (value.hasOwnProperty(VALUE)) {
          if (value?.value.isBinding) {
            let resolvedValue = resolveAlias(value?.value?.value, props.inputMetaData.aliases);
            errors = getValidationRuleErrors(resolvedValue);
          } else {
            errors = getValidationRuleErrors(value?.value);
          }
        }
        if (errors.length > 0 && !errorParamKey.includes(key)) {
          dispatch(
            setArresterErrorMessage({ object: { ...value, groupKey: key }, isError: errors })
          );
          errorParamKey.push(key);
        }
      }
    })
  }
  //This function is to update the value to the reducer state for the First Table Arrester
  const updateValuetoJSON = (key, inputvalue, itemKey, index) => {
    dispatch(updateArresterInputValue({ key, inputvalue, itemKey, index: -1 }));
    checkValidationRules(
      {
        ...arrestInputJSON[key].value,
        value: inputvalue,
      },
      index
    );
  };

  //This function is to update the value to the reducer state for the Second Table Arrester
  const updateValueForCurrentSharingParam = (key, inputvalue, itemKey) => {
    if (arrestInputJSON.hasOwnProperty(key)) {
      dispatch(updateArresterInputValue({ key, inputvalue, itemKey }));
    } else if (siplandliplinputs.hasOwnProperty(key)) {
      dispatch(updateSiplandLiplParams({ key, inputvalue, itemKey }));
    }
    dispatch(updateCurrentSharingParams({ key, itemKey, inputvalue }));
  };

  //This function is to check validation for current sharing params in Second Table Arrester
  const validationCheckCurrentParams = (index, invalue) => {
    let object = currentSharingParam[index];
    let errors = getValidationRuleErrors({ ...object?.value, value: invalue });
    dispatch(setCurrentParamErrors({ index, isError: errors }));
  };
  
  const customParams = AC_DC_ARRESTOR_GROUP_IDS[0] === props?.groupId ? AC_ARRESTER_PARAMS :
    AC_DC_ARRESTOR_GROUP_IDS[1] === props?.groupId ? DC_ARRESTER_PARAMS : [];

  const formatData = (arresterTable) => {
    arresterTable?.forEach((record) => {
      if (record['EnergyCol']) {
        record['EnergyCol'] = parseFloat(record['EnergyCol']).toExponential(4);
      }
      customParams.forEach((param) => {
        if (record[param]) {
          record[param] = parseFloat(record[param]).toFixed(4);
        }
      })
    })
    return arresterTable;
  };
  //This function is to send the flattenJson to payload and get the response from api
  const onGenerateClick = () => {
    let payload = flattenJSON(arrestInputJSON, props.inputMetaData.aliases);
    if (errorParamKey.length === 0) {
      dispatch(setIsLoading(true));
      dispatch(setInsertValueButtonDisable(false));
      getFilterdData(arrestInputJSON, filter);
      getFilterdData(siplandliplinputs, filter);
      dispatch(setCurrentSharingParams(filter));
      getToken(instance, pythonUtilityApiRequest).then((data) => {
        let token = data?.accessToken;
        getArresterData(token, payload).then((response) => {
          dispatch(setIsLoading(false));
          if (response?.data?.error) {
            displayErrorSnackBar(response?.data?.error)
          } else {
            const formattedData = formatData(response?.data?.Arrester_Table);
            const arresterTableData = {...response?.data, Arrester_Table:formattedData}
            dispatch(setGenerateArresterData(arresterTableData));
            dispatch(setToggleTableArresterWindow(true));
          }
        });
      });
    }
  };

  /**
   * on Insert Value Click
   */
  const onInsertValuesClick = () => {
    if (Object.keys(selectedArresterTableRecord).length > 0) {
      dispatch(setInitialGeneralData({ general_inputs: arrestInputJSON, sipl_and_lipl_inputs: siplandliplinputs, currentSharingParam, selectedArresterTableRecord }));
      dispatch(addArresterTableRecord());
      dispatch(setToggleTableArresterWindow(false));
      dispatch(setIsDirtyArresterTable(false));
      props.setIsDirty(true);
      dispatch(setControlPanelStatus(true));
      props.handleArresterTableDialogPopup();
    }
  };

  //Confirmation pop when form is dirty
  const onCloseClick = () => {
    if (isDirtyArresterTable && !props.isProjectArchived) {
      setConfirmationDialog(true);
    } else {
      dispatch(setToggleTableArresterWindow(false));
      props.handleArresterTableDialogPopup();
    }
  };
  //this function is to close the confirmation pop up when OK button is clicked
  const onConfirmationClick = () => {
    if(Object.keys(props?.boundValue).length != 0 ){
      if (isDirtyArresterTable && currentStatus === taskExecutionStatus.Uninitialized) {
        const deleteEdgesFunction = getCanvasDetails?.deleteEdgesFunction;
        deleteAlieseJsonData(ALIASES, props?.boundValue, props.inputMetaData, deleteEdgesFunction);
      }
    }
    if( taskExecutionStatus.Draft === currentStatus || currentStatus === taskExecutionStatus.New){
      const modelData =  JSON.parse(JSON.stringify(tempModelData));
      props.setModelData(modelData);
      dispatch(updateControlPanelData({
        input: tempModelData.input,
        output: tempModelData.output
      }));
    }
    dispatch(resetGeneralData());
    dispatch(setIsDirtyArresterTable(false));
    dispatch(setToggleTableArresterWindow(false));
    props.handleArresterTableDialogPopup();
  };
  const handleCurrentSharing = () => {
    setShowCurrentSharing(true);
  };
  const handleCloseCurrentSharing = () => {
    setShowCurrentSharing(false);
  };
  const bindingIconClickHandler = (item) => {
    setOpenDataBindingPopup(true);
    setBindingItemData(item);
  };

  const boundDataCallBack = (data, path, sourceParamValue, sourceParamUnitValue, sourceNodeId, taskName) => {
    let pathWithOutNodeLabel = "";
    if (taskName !== "" && taskName !== undefined) {
      let taskIndex = path.indexOf(taskName);
      if (taskIndex !== -1) {
        pathWithOutNodeLabel = path.slice(taskIndex + taskName.length);
      }
      let index = pathWithOutNodeLabel.indexOf(".");
      if (index !== -1) {
        pathWithOutNodeLabel =
          pathWithOutNodeLabel.slice(0, index) +
          pathWithOutNodeLabel.slice(index + 1); // Removes the character at the found index
      }
    }
    setOpenDataBindingPopup(false);
    const keyValue = addBindingToMetaData(props.inputMetaData, props.setInputMetaData, pathWithOutNodeLabel, sourceNodeId, sourceParamValue, sourceParamUnitValue);
    const newValue = {
      "value": `[[${keyValue}]]`,
      "unit_conversion": {
        "operator": data?.targetUnitOperatorValue ? data?.targetUnitOperatorValue : "",
        "operand": data?.targetUnitValue ? data?.targetUnitValue : data?.targetUnitValue === 0 ? 0 : "",
        "targetUnitValue": data?.Unit ? data?.Unit : "",
      },
      "isVectorGenerated": false,
      "isBinding": true,
      "path": path
    }
    props?.setboundValue(newValue?.value);
    let generalInputsData = props.modelData?.input?.general_inputs;
    const [paramkey, paramValue] = Object.entries(generalInputsData).find(([key]) => key === bindingItemData?.groupKey)
    if (paramkey != undefined && paramValue != undefined) {
      if (generalInputsData[paramkey]?.isErrorMessages) {
        delete generalInputsData[paramkey]['isErrorMessages'];
      }
      generalInputsData[paramkey].value = { ...paramValue.value, ...newValue }
    }
    const modelData = {
      input: {
        air_clearance: props.modelData?.input?.air_clearance,
        general_inputs: generalInputsData,
        inserted_values: props.modelData?.input?.inserted_values,
        sipl_and_lipl_inputs: props.modelData?.input?.sipl_and_lipl_inputs,
        sipl_lipl_margins: props.modelData?.input?.sipl_lipl_margins,
      },
      output: props.modelData?.output,
    }
    props.setModelData(modelData);
    dispatch(updateControlPanelData({
      input: JSON.parse(JSON.stringify(modelData.input)),
      output: JSON.parse(JSON.stringify(modelData.output)),
    }));
    dispatch(setIsDirtyArresterTable(true));
    setUnitValue([]);
  };

  const resolveBoundedPath = (item) => {
    const aliaseData = getAliasesData(item, props.inputMetaData);
    const result = props.nodes.find(
      (e) => e.data.id == aliaseData.sourceNodeId
    );
    return `${result?.data?.label}.${aliaseData?.path}(${aliaseData?.sourceValue ? aliaseData?.sourceValue : EMPTY_VAL
      } ${aliaseData?.sourceUnit})`;
  };

  const handleBindingRightClick = (evt, obj, index) => {
    evt.preventDefault();
    let path = GENERAL_INPUTS + obj?.groupKey;
    setBoundedPath(path);
    setAnchorEl(evt.target.parentElement);
    const aliaseData = getAliasesData(obj?.value?.value, props.inputMetaData);
    const result = props.nodes.find((data) => {
      return data?.id == aliaseData?.sourceNodeId;
    });
    const parameterValues = {
      value: {
        value: obj.value.value,
        isBinding: true,
        unit_conversion: {
          operand: 1
        }
      },
      groupKey: obj?.groupKey
    };
    setBindingItemData({ ...parameterValues });
    setSourceNodeName(result?.data?.label);
    setUnitValue([]);
    dispatch(setTempModelData(
      JSON.parse(JSON.stringify(props.modelData))
    ));
  };

  const onEditBindingHandler = () => {
    setOpenDataBindingPopup(true);
  };
  const onDeleteBindingHandler = () => {
    let generalInputsData = props.modelData?.input?.general_inputs; 
    const [paramkey, paramValue] = Object.entries(generalInputsData).find(([key]) => key === bindingItemData.groupKey)
    if (paramkey != undefined && paramValue != undefined) {
      delete generalInputsData[paramkey].value['unit_conversion'];
      delete generalInputsData[paramkey].value['isVectorGenerated'];
      delete generalInputsData[paramkey].value['isBinding'];
      generalInputsData[paramkey].value.value = null;
    }
    const modelData = {
      input: {
        air_clearance: props.modelData?.input.air_clearance,
        general_inputs: generalInputsData,
        inserted_values: props.modelData?.input?.inserted_values,
        sipl_and_lipl_inputs: props.modelData?.input.sipl_and_lipl_inputs,
        sipl_lipl_margins: props.modelData?.input.sipl_lipl_margins,
      },
      output: props.modelData?.output,
    }
    props.setModelData(modelData);
    dispatch(updateControlPanelData({
      input: JSON.parse(JSON.stringify(modelData.input)),
      output: JSON.parse(JSON.stringify(modelData.output)),
    }));
    resetBindingData();
    dispatch(setIsDirtyArresterTable(true));
    setUnitValue([]);
  };

  const resetBindingData = () => {
    setBindingItemData({});
    setSourceNodeName("");
    setBoundedPath("");
    setUnitValue([]);
  };

  const handleBindingNavigation = (item) => {
    setBindingItem(item);
    if (isDirtyArresterTable) {
      setNavigateOpenConfirmationDialog(true);
    } else {
      closingBindingPopup(item);
    }
  };
  const closingBindingPopup = (item) => {
    let bItem = item ? item : bindingItem;
    const aliaseData = getAliasesData(bItem, props.inputMetaData);
    const result = props.nodes.find(
      (e) => e.data.id == aliaseData.sourceNodeId
    );
    props.setSearchParams({ expand: result?.data?.label.toLowerCase() });
    if (isDirtyArresterTable) {
      const deleteEdgesFunction = getCanvasDetails?.deleteEdgesFunction;
      deleteAlieseJsonData(ALIASES, bItem, props.inputMetaData, deleteEdgesFunction);
    }
    dispatch(resetGeneralData());
    dispatch(setToggleTableArresterWindow(false));
    props.handleArresterTableDialogPopup();
  };

  return {
    taskParamValue,
    nodeSuggestions,
    setNavigateOpenConfirmationDialog,
    closingBindingPopup,
    openNavigateConfirmationDialog,
    handleBindingNavigation,
    onDeleteBindingHandler,
    onEditBindingHandler,
    setAnchorEl,
    anchorEl,
    boundedPath,
    handleBindingRightClick,
    resolveBoundedPath,
    bindingItemData,
    setBindingItemData,
    sourceNodeName,
    setSourceNodeName,
    unitValue,
    setUnitValue,
    boundDataCallBack,
    setOpenDataBindingPopup,
    bindingIconClickHandler,
    openDataBindingPopup,
    parameters,
    updateValuetoJSON,
    flattenJSON,
    onGenerateClick,
    showArresterTable,
    setShowArresterTable,
    validationCheckCurrentParams,
    updateValueForCurrentSharingParam,
    onCloseClick,
    openConfirmationDialog,
    setConfirmationDialog,
    onConfirmationClick,
    handleCurrentSharing,
    showCurrentSharing,
    handleCloseCurrentSharing,
    setEnergyFactor,
    energyFactor,
    onInsertValuesClick,
    isLoading,
    checkAllErrors,
    selectedArresterTableRecord
  };
};
export default useArresterTable;

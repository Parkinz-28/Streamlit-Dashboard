import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useMsal } from "@azure/msal-react";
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
  setTempInputMetaData,
} from "pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { getArresterData } from "core/services/executionService/ArresterUtils";
import { getToken } from "core/services/authService/authService";
import { pythonUtilityApiRequest } from "core/services/authService/authConfig";
import { getValidationRuleErrors } from "core/utilities/dataModelUtilities";
import { GENERAL_INPUTS, ALIASES, MCP_CALC_TASKIDS, TASK, EMPTY_VAL, IS_ERROR_MESSAGE, OBJECT, VALUE, MMT_TASKID, ALIAS_START, ALIAS_END} from "core/constants.js";
import {
  flattenJSON,
  getFilterdData,
  processObjectToArray,
} from "core/utilities/arresterTableUtilities";
import { setControlPanelStatus } from "pages/workflowManagement/useWorkspaceManagementSlice";
import { addBindingToMetaData, getAliasesData } from "pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { resolveAlias } from "pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { taskExecutionStatus } from "core/enums";
import { deleteAlieseJsonData} from "core/utilities/updateBindingDataUtilities";
import useSnackBarService from "core/utilities/useSnackBarService";
import { removeBindingValueInControlPanel, setControlPanelDirty, updateControlPanelValues, updateSelectedNodeInputDetails, updatedBindingValueInControlPanel } from "pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import { updateArresterTableData } from 'pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice';
import { t } from "i18next";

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
  let filter = [];
  const inputMetaDataDetails = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.InputMetadata
  );
  const workSpaceId = useSelector(
    (state) => state.workspaceStore.canvas.workSpace.workspaceId
  );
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
  const arrestorTableValue = useSelector(
    (store) => store.arresterTableStore.controlPanelData.input.inserted_values.Arrester_Table.value.value
  );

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
  const tempInputMetaData = useSelector(
    (store) => store.arresterTableStore.tempInputMetaData
  );
  const selectedTaskNodeDetails = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.nodeDetails
  );
  const nodes = useSelector((store)=> store.workspaceStore.canvas.workSpace.Nodes);
  const availableNodesForBinding = nodes.filter((e) => e?.id !== selectedTaskNodeDetails?.id);
  
  const taskId = useSelector((store)=> store.workspaceStore.canvas.selectedNode.nodeDetails.data?.taskId);
  const dispatch = useDispatch();
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [showCurrentSharing, setShowCurrentSharing] = useState(false);
  const [energyFactor, setEnergyFactor] = useState("");
  let errorParamKey = [];
  const isMMTNode = selectedTaskNodeDetails?.data?.taskId === MMT_TASKID;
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
  
  useEffect(() => {
    if (props?.modelData != undefined) {
      dispatch(setTempModelData(
        JSON.parse(JSON.stringify(props?.modelData))
      ));
    }
    if(inputMetaDataDetails?.aliases != undefined){
      dispatch(setTempInputMetaData(
        JSON.parse(JSON.stringify(inputMetaDataDetails))
      ));
    }
  }, [inputMetaDataDetails]);

  const checkAllErrors = () => {
    Object.entries(arrestInputJSON).map((paramObj) => {
      const [key, value] = paramObj;
      let errors = [];
      if (typeof value === OBJECT) {
        if (value.hasOwnProperty(VALUE)) {
          if (value?.value.isBinding) {
            let resolvedValue = resolveAlias(value?.value?.value, inputMetaDataDetails.aliases);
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
    let errors = invalue !== "" && getValidationRuleErrors({ ...object?.value, value: invalue });
    dispatch(setCurrentParamErrors({ index, isError: errors }));
  };

  //This function is to send the flattenJson to payload and get the response from api
  const onGenerateClick = () => {
    let payload = flattenJSON(arrestInputJSON, tempInputMetaData?.aliases);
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
            const Arrester_Table = response?.data;
            dispatch(setGenerateArresterData(Arrester_Table));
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
      dispatch(updateArresterTableData({selectedRecord:selectedArresterTableRecord,general_inputs:arrestInputJSON, sipl_and_lipl_inputs:siplandliplinputs}))
      //dispatch(updateControlPanelValues({ groupKey: "inserted_values", parameterKey: "Arrester_Table", valueKey: "value", updateKey: "value", value: selectedArresterTableRecord }))
      dispatch(setToggleTableArresterWindow(false));
      dispatch(setIsDirtyArresterTable(false));
      dispatch(setControlPanelDirty(true));
      dispatch(setControlPanelStatus(true));
      props.handleArresterTableDialogPopup();
    }
  };

  //Confirmation pop when form is dirty
  const onCloseClick = () => {
    if (isDirtyArresterTable && !props.isProjectArchived) {
      setConfirmationDialog(true);
    } else {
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
    if(taskExecutionStatus.Draft === currentStatus || currentStatus === taskExecutionStatus.New){
      const modelData =  JSON.parse(JSON.stringify(tempModelData));
      //props.setModelData(modelData);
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
    //const keyValue = addBindingToMetaData(inputMetaDataDetails, props.setInputMetaData, pathWithOutNodeLabel, sourceNodeId, sourceParamValue, sourceParamUnitValue);
    const metaDataKey =
      Object.keys(inputMetaDataDetails?.aliases || {})?.length === 0
        ? "V1"
        : `V${parseInt(
          Object.keys(inputMetaDataDetails?.aliases)
            ?.pop()
            ?.replace("V", "")
        ) + 1
        }`;
    const newValue = {
      "value": `[[${metaDataKey}]]`,
      "unit_conversion": {
        "operator": data?.targetUnitOperatorValue ? data?.targetUnitOperatorValue : "",
        "operand": data?.targetUnitValue ? data?.targetUnitValue : data?.targetUnitValue === 0 ? 0 : "",
        "targetUnitValue": data?.Unit ? data?.Unit : "",
      },
      "isBinding": true,
      "path": path
    }
    const aliasesData = {
      sourceNodeId: parseInt(sourceNodeId),
      path: pathWithOutNodeLabel,
      sourceValue: sourceParamValue,
      origin: "output",
      sourceUnit: sourceParamUnitValue,
    };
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
    dispatch(
      updatedBindingValueInControlPanel({
        groupKey: 'general_inputs',
        parameterKey:bindingItemData?.groupKey,
        valueKey: "value",
        updateKey: "value",
        value: newValue,
        metaDataKey: metaDataKey,
        aliasesData: aliasesData,
      })
    );
    dispatch(setIsDirtyArresterTable(true));
    setUnitValue([]);
  };

  const resolveBoundedPath = (item) => {
    const aliaseData = getAliasesData(item,inputMetaDataDetails);
    const result = nodes.find(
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
    const aliaseData = getAliasesData(obj?.value?.value, inputMetaDataDetails);
    const result = nodes.find((data) => {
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
    dispatch(
      removeBindingValueInControlPanel({
        groupKey: 'general_inputs',
        parameterKey: bindingItemData?.groupKey,
        valueKey: "value",
        updateKey: "value",
        valueToBeDeleted: bindingItemData?.value?.value
          ?.replace(ALIAS_START, "")
          .replace(ALIAS_END, ""),
      })
    );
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
    if (props.isDirty || isDirtyArresterTable || currentStatus === taskExecutionStatus.New) {
      setNavigateOpenConfirmationDialog(true);
    } else {
      closingBindingPopup(item);
    }
  };
  const closingBindingPopup = (item) => {
    let bItem = item ? item : bindingItem;
    const aliaseData = getAliasesData(bItem, props.inputMetaData);
    const result = nodes.find(
      (e) => e.data.id == aliaseData.sourceNodeId
    );
    props?.setSearchParams({ expand: result?.data?.label.toLowerCase() });
    if (isDirtyArresterTable) {
      const deleteEdgesFunction = getCanvasDetails?.deleteEdgesFunction;
      deleteAlieseJsonData(ALIASES, bItem, props.inputMetaData, deleteEdgesFunction);
    }
    dispatch(resetGeneralData());
    dispatch(setToggleTableArresterWindow(false));
    props.handleArresterTableDialogPopup();
  };

  return {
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
    selectedArresterTableRecord,
    nodes,
    taskId,
    workSpaceId,
    selectedTaskNodeDetails,
    isMMTNode,
    inputMetaDataDetails,
    validationCheckCurrentParams,
    availableNodesForBinding
  };
};
export default useArresterTable;

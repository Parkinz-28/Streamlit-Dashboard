import { useState } from "react";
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
  setInitialGeneralData,
  setIsLoading,
  setBindingValue,
  setBoundedValues,
  updateTempDataBinding,
  removeBindingValueInTempData,
} from "@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { getArresterData } from "@core/services/executionService/ArresterUtils";
import { getToken } from "@core/services/authService/authService";
import { pythonUtilityApiRequest } from "@core/services/authService/authConfig";
import { getValidationRuleErrors } from "@core/utilities/dataModelUtilities";
import {  SOURCENODEID,GENERAL_INPUTS, EMPTY_VAL, ERRORS, OBJECT, VALUE, MMT_TASKID, ALIAS_START, ALIAS_END, SYMMETRICAL, ASYMMETRICAL, FLOAT, INTEGRATOR } from "@core/constants.js";
import {
  flattenJSON,
  getFilterdData,
  processObjectToArray,
} from "@core/utilities/arresterTableUtilities";
import { getAliasesData } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { resolveAlias, 
  isSourceNodeAvailable, resolveAliases } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { updateArresterTableData } from "@pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import { useTranslation } from "react-i18next";

const useArresterTable = (props) => {
  const { t } = useTranslation();
  const { displayErrorSnackBar } = useSnackBarService();
  const { instance } = useMsal();
  const [displayEdit, setDisplayEdit] = useState(true);
  const [showArresterTable, setShowArresterTable] = useState(false);
  const [openDataBindingPopup, setOpenDataBindingPopup] = useState(false);
  const [unitValue, setUnitValue] = useState([]);
  const [sourceNodeName, setSourceNodeName] = useState("");
  const [bindingItemData, setBindingItemData] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [boundedPath, setBoundedPath] = useState({});
  const [openNavigateConfirmationDialog, setNavigateOpenConfirmationDialog] = useState(false);
  const [bindingItem, setBindingItem] = useState(null);
  const [selectedSourceNodeId, setSelectedSourceNodeId] = useState()
  let filter = [];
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

  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);

  const controlPanelData = useSelector(
    (store) => store.arresterTableStore.controlPanelData
  );
  const arrestInputJSON = controlPanelData?.input?.general_inputs

  const siplandliplinputs = controlPanelData?.input?.sipl_and_lipl_inputs
  const siplandliplMargins = controlPanelData?.input?.sipl_lipl_margins
  const siplandliplAirClearance = controlPanelData?.input?.air_clearance

  const currentSharingParam = useSelector(
    (store) => store.arresterTableStore.currentSharingParam
  );
  const isLoading = useSelector((store) => store.arresterTableStore.isLoading);

  const currentStatus = useSelector(
    (store) => store.arresterTableStore.currentStatus
  );
  const tempInputMetaData = useSelector(
    (store) => store.arresterTableStore.tempInputMetaData
  );
  const selectedTaskNodeDetails = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.nodeDetails
  );
  const nodes = useSelector((store)=> store.workspaceStore.canvas.workSpace.Nodes);
  const availableNodesForBinding = nodes.filter((e) => e?.id !== selectedTaskNodeDetails?.id);
  const isDirty = useSelector((store) => store.workspaceStore.canvas.selectedNode.Input.IsInputDirty)
  const taskId = useSelector((store)=> store.workspaceStore.canvas.selectedNode.nodeDetails.data?.taskId);
  const dispatch = useDispatch();
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [showCurrentSharing, setShowCurrentSharing] = useState(false);
  const [energyFactor, setEnergyFactor] = useState("");
  let errorParamKey = [];
  const isMMTNode = selectedTaskNodeDetails?.data?.taskId === MMT_TASKID;
  let parameters = processObjectToArray(arrestInputJSON);
  const isSymmetrical = selectedTaskNodeDetails?.data?.taskName?.toString().includes(SYMMETRICAL);
  const isAsymmetrical = selectedTaskNodeDetails?.data?.taskName?.toString().includes(ASYMMETRICAL);
  const isEArrester = selectedTaskNodeDetails?.data?.taskName?.toString().startsWith('E');
  //This function is to check validation of each parameter in the First Table Arrester
  const checkValidationRules = (item, index) => {
    let errors = getValidationRuleErrors(item);
    if (errors && errors.length > 0) {
      dispatch(
        setArresterErrorMessage({ object: parameters[index], isError: errors })
      );
      errorParamKey.push(parameters[index]?.groupKey);
    } else if (parameters[index].hasOwnProperty(ERRORS) && parameters[index]?.errors.length > 0) {
      let errorIndex = errorParamKey.indexOf(parameters[index]?.groupKey);
      errorParamKey.splice(errorIndex, 1);
      dispatch(setRemoveErrorMessage({ object: parameters[index] }));
    }
  };

  const checkAllErrors = () => {
    Object.entries(arrestInputJSON).forEach((paramObj) => {
      const [key, parameter] = paramObj;
      let errors = [];
      if (typeof parameter === OBJECT) {
        if (parameter.hasOwnProperty(VALUE)) {
          if (parameter?.value.isBinding) {
            let resolvedValue = resolveAlias(parameter?.value?.value, tempInputMetaData.aliases);
            errors = getValidationRuleErrors({...parameter.value,value:resolvedValue});
          } else {
            errors = getValidationRuleErrors(parameter?.value);
          }
        }
        if (errors.length > 0 && !errorParamKey.includes(key)) {
          dispatch(
            setArresterErrorMessage({ object: { ...parameter, groupKey: key }, isError: errors })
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

  const handleArresterData = (response) => {
    const Arrester_Table = response?.data;
    dispatch(setGenerateArresterData(Arrester_Table));
    dispatch(setToggleTableArresterWindow(true));
  }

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
            handleArresterData(response);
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
      dispatch(setInitialGeneralData({ general_inputs: arrestInputJSON, sipl_and_lipl_inputs: siplandliplinputs, currentSharingParam, selectedArresterTableRecord, inputMetaData: tempInputMetaData}));
      dispatch(addArresterTableRecord());
      dispatch(updateArresterTableData({selectedRecord:selectedArresterTableRecord,general_inputs:arrestInputJSON, sipl_and_lipl_inputs:siplandliplinputs, sipl_lipl_margins: siplandliplMargins, air_clearance: siplandliplAirClearance, inputMetaData: tempInputMetaData, isDirty:isDirtyArresterTable}));
      dispatch(setToggleTableArresterWindow(false));
      dispatch(setIsDirtyArresterTable(false));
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
    dispatch(resetGeneralData());
    dispatch(setIsDirtyArresterTable(false));
    dispatch(setToggleTableArresterWindow(false));
    props.handleArresterTableDialogPopup();
    getCanvasDetails.getEdgesFromStorage()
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

  const boundDataCallBack = (data, path, sourceParamValue, sourceParamUnitValue, sourceNodeId, taskName, origin) => {
    let pathWithOutNodeLabel = "";
    if(origin !== INTEGRATOR[0]){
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
    } else{
      pathWithOutNodeLabel =  path
    }
    setOpenDataBindingPopup(false);
    let allBindingKeys = Object.keys(tempInputMetaData?.aliases)
    const editBindingKey =bindingItemData?.value?.isBinding === true ? bindingItemData?.value?.value?.split("[[").join("").split("]]").join("") : "";

    let metaDataKey =
      Object.keys(tempInputMetaData?.aliases || {})?.length === 0
        ? "V1"
        : `V${parseInt(
          Object.keys(tempInputMetaData?.aliases)
            ?.pop()
            ?.replace("V", "")
        ) + 1
        }`;

    if (allBindingKeys && editBindingKey) {
      allBindingKeys.forEach((data) => {
        if (data === editBindingKey) {
          metaDataKey = data
        }
      })
    }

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
      sourceValue: (sourceParamValue === EMPTY_VAL || sourceParamValue === null) ? "null" : parseFloat(sourceParamValue),
      origin: origin,
      sourceUnit: sourceParamUnitValue,
      valueType: FLOAT
    };
    const [paramkey, paramValue] = Object.entries(arrestInputJSON).find(([key]) => key === bindingItemData?.groupKey)
    if (paramkey != undefined && paramValue != undefined) {
      if (arrestInputJSON[paramkey]?.errors) {
        dispatch(setRemoveErrorMessage({object: bindingItemData}));
      }
      let value = { ...paramValue.value, ...newValue };
      dispatch(setBindingValue({paramKey: paramkey, paramValue: value}));
    }
    dispatch(setBoundedValues(newValue?.value));
    dispatch(
      updateTempDataBinding({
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
    const aliaseData = getAliasesData(item,tempInputMetaData);
    const result = nodes.find(
      (e) => e.data.id == aliaseData.sourceNodeId
    );
    return `${result?.data?.label}.${aliaseData?.path}(${aliaseData?.sourceValue ? aliaseData?.sourceValue : EMPTY_VAL
      } ${aliaseData?.sourceUnit})`;
  };

  const handleBindingRightClick = (evt, obj, index) => {
    evt.preventDefault();
    let sourceNodeId = resolveAliases(obj?.value?.value,tempInputMetaData, SOURCENODEID);
    let isSourceNodeUndefined = isSourceNodeAvailable(sourceNodeId, nodes);
    if (isSourceNodeUndefined) {
        setDisplayEdit(false);
    }
    let path = GENERAL_INPUTS + obj?.groupKey;
    setBoundedPath(path);
    setAnchorEl(evt.target.parentElement);
    const aliaseData = getAliasesData(obj?.value?.value, tempInputMetaData);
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
    setSelectedSourceNodeId(result?.id)
    setUnitValue([]);
  };

  const onEditBindingHandler = () => {
    setOpenDataBindingPopup(true);
  };
  const onDeleteBindingHandler = () => {
    dispatch(
      removeBindingValueInTempData({
        groupKey: 'general_inputs',
        parameterKey: bindingItemData?.groupKey,
        valueKey: "value",
        updateKey: "value",
        valueToBeDeleted: bindingItemData?.value?.value
          ?.replace(ALIAS_START, "")
          .replace(ALIAS_END, ""),
      })
    );
    const deleteEdgesFunction = getCanvasDetails?.deleteEdgesFunction;
    deleteEdgesFunction(selectedSourceNodeId)
    resetBindingData();
    setUnitValue([]);
  };

  const resetBindingData = () => {
    setBindingItemData({});
    setSourceNodeName("");
    setBoundedPath("");
    setUnitValue([]);
  };

  const handleBindingNavigation = (item) => {
    let sourceNodeId = resolveAliases(item, tempInputMetaData, SOURCENODEID);
    let isSourceNodeUndefined = isSourceNodeAvailable(sourceNodeId, nodes);
    setBindingItem(item);
    if ( isDirty || isDirtyArresterTable) {
      if (isSourceNodeUndefined) {
        displayErrorSnackBar(t("SourceIsMissingErrorMsg"));
      }else{
        setNavigateOpenConfirmationDialog(true);
      }
    } else {
      if (isSourceNodeUndefined) {
        displayErrorSnackBar(t("SourceIsMissingErrorMsg"));
      }else{
        closingBindingPopup(item);
      }
    }
  };
  const closingBindingPopup = (item) => {
    let bItem = item ? item : bindingItem;
    const aliaseData = getAliasesData(bItem, tempInputMetaData);
    const result = nodes.find(
      (e) => e.data.id == aliaseData.sourceNodeId
    );
    props?.setSearchParams({ expand: result?.data?.label.toLowerCase() });
    if (isDirtyArresterTable) {
      getCanvasDetails?.getEdgesFromStorage();
    }
    dispatch(resetGeneralData());
    dispatch(setToggleTableArresterWindow(false));
    props.handleArresterTableDialogPopup();
  };

  return {
    isViewerRole,
    displayEdit,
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
    tempInputMetaData,
    validationCheckCurrentParams,
    availableNodesForBinding,
    isAsymmetrical,
    isSymmetrical,
    isEArrester,
  };
};
export default useArresterTable;

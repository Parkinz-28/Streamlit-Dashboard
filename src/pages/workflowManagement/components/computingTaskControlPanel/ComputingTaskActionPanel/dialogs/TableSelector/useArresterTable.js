import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useMsal } from "@azure/msal-react";
import { projectStatus } from "@core/enums";
import { DEFAULT_ALIAS, ALIAS_PREFIX, SOURCENODEID, GENERAL_INPUTS, EMPTY_VAL, ERRORS, OBJECT, VALUE, ALIAS_START, ALIAS_END, FLOAT, DCOV, TEXTBOX, ID } from "@core/constants.js";
import { convertBindingValueToString } from "@core/utilities/misc";
import { getArresterData } from "@core/services/executionService/ArresterUtils";
import { getToken } from "@core/services/authService/authService";
import { pythonUtilityApiRequest } from "@core/services/authService/authConfig";
import { getValidationRuleErrors } from "@core/utilities/dataModelUtilities";
import useSnackBarService from "@core/utilities/useSnackBarService";
import {
  flattenJSON,
  getFilterdData,
  processObjectToArray,
} from "@core/utilities/arresterTableUtilities";
import { closeAutoBind, displayAutoBind } from '@components/dataModel/autoBind/store/autoBindSlice';
import { resolveAlias, 
  isSourceNodeAvailable, resolveAliases } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { setWorkSpaceStatus } from "@pages/workflowManagement/workspaceManagementSlice";
import { updateArresterTableData } from "@pages/workflowManagement/components/store/workspaceSlice";
import { getAliasesData } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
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
  setBoundedValues,
  updateTempDataBinding,
  removeBindingValueInTempData,
} from "@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import useConfirmationService from "@core/utilities/useConfirmationService";

const useArresterTable = (props) => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const { instance } = useMsal();
  const dispatch = useDispatch();
  const { displayDefaultConfirmation } = useConfirmationService();
  const [showCurrentSharing, setShowCurrentSharing] = useState(false);
  const [energyFactor, setEnergyFactor] = useState("");
  const [displayEdit, setDisplayEdit] = useState(true);
  const [showArresterTable, setShowArresterTable] = useState(false);
  const [openDataBindingPopup, setOpenDataBindingPopup] = useState(false);
  const [unitValue, setUnitValue] = useState([]);
  const [sourceNodeName, setSourceNodeName] = useState("");
  const [bindingItemData, setBindingItemData] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [boundedPath, setBoundedPath] = useState({});
  const [bindingItem, setBindingItem] = useState(null);
  const [selectedSourceNodeId, setSelectedSourceNodeId] = useState();

  const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
  const workSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);
  const createEdgesFunction = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo?.createEdgesFunction);
  const deleteEdgesFunction = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo?.deleteEdgesFunction);
  const getEdgesFromStorage = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo?.getEdgesFromStorage);
  const getNodes = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.reactFlowInstance?.getNodes);
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const currentProjectStatus = useSelector((state) => state.workspaceStore.selectedProject.projectStatus);
  const selectedNode = useSelector((state) => state.workspaceStore.canvas.selectedNode);
  const {label, taskId, studyResourceGroupId} = useSelector((state) => {
    const nodeDetails = state.workspaceStore.canvas.selectedNode?.nodeDetails;
    return {
      label: nodeDetails.data?.label,
      taskId: nodeDetails.data?.taskId,
      studyResourceGroupId: nodeDetails?.data?.study_resource_group_id,
    };
  });
  const isDirty = useSelector((store) => store.workspaceStore.canvas.selectedNode.Input.IsInputDirty)
  const targetInputModel = useSelector((state) => state.workspaceStore?.canvas?.selectedNode?.Input?.Input_jsonb);
  const selectedArresterTableRecord = useSelector((store) => store.arresterTableStore.selectedArresterTableRecord);
  const isDirtyArresterTable = useSelector((store) => store.arresterTableStore.isDirtyArresterTable);
  const currentSharingParam = useSelector((store) => store.arresterTableStore.currentSharingParam);
  const isLoading = useSelector((store) => store.arresterTableStore.isLoading);
  const tempInputMetaData = useSelector((store) => store.arresterTableStore.tempInputMetaData);
  const arrestInputJSON = useSelector((store) => store.arresterTableStore.controlPanelData?.input?.general_inputs);
  const siplandliplinputs = useSelector((store) => store.arresterTableStore.controlPanelData?.input?.sipl_and_lipl_inputs);
  const siplandliplMargins = useSelector((store) => store.arresterTableStore.controlPanelData?.input?.sipl_lipl_margins);
  const siplandliplAirClearance = useSelector((store) => store.arresterTableStore.controlPanelData?.input?.air_clearance);
  const initArresterInputData = useSelector((store) => store.arresterTableStore.initArresterInputData);
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const insertValueToggle = useSelector((store) => store.arresterTableStore.insertValueToggle);
  const toggleTableArresterWindow = useSelector((store) => store.arresterTableStore.toggleTableArresterWindow);
  const generateArresterData = useSelector((store) => store.arresterTableStore.generateArresterData);
  const saveEdgesInStorage = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.saveEdgesInStorage);
  
  const taskInstanceId = searchParams?.get(ID);
  const availableNodesForBinding = getNodes()?.filter((e) => e?.id !== taskInstanceId);
  const isArchivedOrPublished = currentProjectStatus === projectStatus.ARCHIVED || workspaceOutdated === projectStatus.ARCHIVED || isPublished;
  let parameters = processObjectToArray(arrestInputJSON);
  let filter = [];
  let errorParamKey = [];

  //This function is to check validation of each parameter in the First Table Arrester
  const checkValidationRules = (selectedNode, item, index) => {
    let errors = getValidationRuleErrors(selectedNode, item);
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

  const checkAllErrors = (selectedNode) => {
    Object.entries(arrestInputJSON).forEach((paramObj) => {
      const [key, parameter] = paramObj;
      let errors = [];
      if (typeof parameter === OBJECT) {
        if (parameter.hasOwnProperty(VALUE)) {
          if (initArresterInputData[key].isBinding) {
            if (key != DCOV){
              let resolvedValue = resolveAlias(initArresterInputData[key]?.value, tempInputMetaData.aliases);
            errors = getValidationRuleErrors(selectedNode,{...parameter.value,value:resolvedValue});
         } } else {
            errors = getValidationRuleErrors(selectedNode,{...parameter?.value,value : initArresterInputData[key]?.value});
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
      selectedNode,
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
  const validationCheckCurrentParams = (selectedNode, index, invalue) => {
    let object = currentSharingParam[index];
    let errors = invalue !== "" && getValidationRuleErrors(selectedNode, { ...object?.value, value: invalue });
    dispatch(setCurrentParamErrors({ index, isError: errors }));
  };

  //This function is to send the flattenJson to payload and get the response from api
  const onGenerateClick = () => {
    let payload = flattenJSON(arrestInputJSON, tempInputMetaData?.aliases, initArresterInputData);
    if (errorParamKey.length === 0) {
      dispatch(setIsLoading(true));
      dispatch(setInsertValueButtonDisable(false));
      getFilterdData(arrestInputJSON, filter, initArresterInputData);
      getFilterdData(siplandliplinputs, filter, initArresterInputData);
      dispatch(setCurrentSharingParams(filter));
      getArresterDataFromApi(payload);
    }
  };

  async function getArresterDataFromApi(payload) {
    try {
      dispatch(setIsLoading(false));
      const data = await getToken(instance, pythonUtilityApiRequest);
      const Arrester_Table = await getArresterData(data?.accessToken, payload);
      await dispatch(setGenerateArresterData(Arrester_Table?.data));
      dispatch(setToggleTableArresterWindow(true));
    } catch (error) {
      displayErrorSnackBar(response?.data?.error)
    }
  }

  /**
   * on Insert Value Click
   */
  const onInsertValuesClick = () => {
    if (Object.keys(selectedArresterTableRecord).length > 0) {
      dispatch(setInitialGeneralData({ general_inputs: arrestInputJSON, sipl_and_lipl_inputs: siplandliplinputs, currentSharingParam, selectedArresterTableRecord, inputMetaData: tempInputMetaData}));
      dispatch(addArresterTableRecord());
      dispatch(updateArresterTableData({initArresterInputData : initArresterInputData,general_inputs:arrestInputJSON, sipl_and_lipl_inputs:siplandliplinputs, sipl_lipl_margins: siplandliplMargins, air_clearance: siplandliplAirClearance, inputMetaData: tempInputMetaData, isDirty:isDirtyArresterTable}));
      dispatch(setToggleTableArresterWindow(false));
      dispatch(setIsDirtyArresterTable(false));
      props.handleArresterTableDialogPopup();
    }
  };

  //Confirmation pop when form is dirty
  const onCloseClick = () => {
    if (isDirtyArresterTable && !isArchivedOrPublished && !isViewerRole) {
      displayDefaultConfirmation({ message: "OnCancelConfimationMessage", onSubmitCallBackFn:() => { onConfirmationClick();} })
    } else {
      dispatch(setToggleTableArresterWindow(false));
      props.handleArresterTableDialogPopup();
    }
  };
  //this function is to close the confirmation pop up when OK button is clicked
  const onConfirmationClick = () => {
    dispatch(setWorkSpaceStatus(true));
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

  const boundDataCallBack = (path, sourceParamValue, sourceParamUnitValue, sourceNodeId, origin, setButtonLoader, name="") => {
    setOpenDataBindingPopup(false);
    setButtonLoader(false);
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
      "isBinding": true,
      "path": path
    }

    const aliasesData = {
      sourceNodeId: parseInt(sourceNodeId),
      path: path,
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
    const result = getNodes()?.find(
      (e) => e.data.id == aliaseData.sourceNodeId
    );
    return `${result?.data?.label}.${(aliaseData?.name)?aliaseData?.name:aliaseData?.path}(${aliaseData?.sourceValue ? aliaseData?.sourceValue : EMPTY_VAL
      } ${aliaseData?.sourceUnit})`;
  };

  const handleBindingRightClick = (evt, obj, item) => {
    evt.preventDefault();
    let nodes = getNodes();
    let sourceNodeId = resolveAliases(obj[item?.groupKey]?.value,tempInputMetaData, SOURCENODEID);
    let isSourceNodeUndefined = isSourceNodeAvailable(sourceNodeId, nodes);
    if (isSourceNodeUndefined) {
      setDisplayEdit(false);
    }
    let path = GENERAL_INPUTS + item?.groupKey;
    setBoundedPath(path);
    setAnchorEl(evt.target.parentElement);
    const aliaseData = getAliasesData(obj[item?.groupKey]?.value, tempInputMetaData);
    const result = nodes?.find((data) => {
      return data?.id == aliaseData?.sourceNodeId;
    });
    const parameterValues = {
      value: {
        value:obj[item?.groupKey]?.value,
        isBinding: true,
      },
      groupKey: item?.groupKey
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
    let nodes = getNodes();
    let sourceNodeId = resolveAliases(item, tempInputMetaData, SOURCENODEID);
    let isSourceNodeUndefined = isSourceNodeAvailable(sourceNodeId, nodes);
    setBindingItem(item);
    if ( isDirty || isDirtyArresterTable) {
      if (isSourceNodeUndefined) {
        displayErrorSnackBar(t("SourceIsMissingErrorMsg"));
      }else{
        displayDefaultConfirmation({ message: "NavigationWarningMsg", onSubmitCallBackFn:() => {  closingBindingPopup('');} })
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
    const result = getNodes()?.find(
      (e) => e.data.id == aliaseData.sourceNodeId
    );
    setSearchParams({ expand: result?.data?.label.toLowerCase(), id: result?.data?.id });
    if (isDirtyArresterTable) {
      getEdgesFromStorage();
    }
    dispatch(resetGeneralData());
    dispatch(setToggleTableArresterWindow(false));
    props.handleArresterTableDialogPopup();
  };

  const getDisplayMessage = (applied, skipped) => {
    if (applied === 0) {
      return `${t("No")} ${t("ParametersBoundedMessage")}`;
    }
    if (skipped === 0) {
      return `${applied} ${t("ParametersBoundedMessage")}`;
    }
    return `${applied} ${t("ParametersBoundedMessage")}, ${skipped} ${t("Skipped")}`;
  }

  const handleAutoBindResponse = (appliedMappings) => {
    const getValueByPath = (model, path) => {
      return path?.split('.')
        .reduce((acc, key) => (acc?.[key] !== undefined) ? acc[key] : undefined, model)
    }
    let [applied, skipped] = [appliedMappings.length, 0];
    if (appliedMappings?.length > 0) {
      let defaultAliasKey = DEFAULT_ALIAS;
      let tempBindingKeys = parseInt(
        Object.keys(tempInputMetaData?.aliases)
          ?.pop()
          ?.replace(ALIAS_PREFIX, "")
      ) || 0;

      let sourceNodes = [];
      let deleteEdgeSourceNodeIds = [];
      appliedMappings.forEach((map) => {
        const targetGroupKey = map.target_group;
        if (map?.validdatabinding) {
          const property = getValueByPath(targetInputModel, `${targetGroupKey}.${map.target_param_key}.${VALUE}`);
          if (property.ui_type === TEXTBOX) {
            const paramValue = initArresterInputData[map.target_param_key]?.value;
            const isBinding = paramValue?.toString()?.includes(ALIAS_START);
            if (isBinding) {
              const bindingKey = paramValue.replace(ALIAS_START, "").replace(ALIAS_END, "");
              const binding = tempInputMetaData?.aliases[bindingKey]
              dispatch(
                removeBindingValueInTempData({
                  groupKey: 'general_inputs',
                  parameterKey: map.target_param_key,
                  valueKey: VALUE,
                  updateKey: VALUE,
                  valueToBeDeleted: bindingKey,
                })
              );
              deleteEdgeSourceNodeIds = [...deleteEdgeSourceNodeIds, binding?.sourceNodeId.toString()];
            }
          }
          const sourceVal = convertBindingValueToString(map?.source_value);
          const aliasesData = {
            sourceNodeId: parseInt(map?.sourcenodeid),
            path: map?.source_param_key,
            sourceValue: sourceVal,
            origin: map?.source_type,
            sourceUnit: (map?.source_guiunit === EMPTY_VAL || map?.source_guiunit === null) ? "" : map?.source_guiunit,
            valueType: map?.value_type || null
          };
          if (sourceVal != undefined && arrestInputJSON[map.target_param_key]?.errors) {
            dispatch(setRemoveErrorMessage({ object: { groupKey: map.target_param_key } }));
          }
          const newAliasNumber = tempBindingKeys + 1;
          let metaDataKey =
            tempBindingKeys?.length === 0
              ? defaultAliasKey
              : `V${newAliasNumber}`;

          const newValue = {
            "value": `[[${metaDataKey}]]`,
            "isBinding": true,
            "path": map.target_group
          }
          tempBindingKeys = tempBindingKeys + 1;
          sourceNodes = [...sourceNodes, map.sourcenodeid];
          dispatch(setBoundedValues(newValue?.value));
          dispatch(
            updateTempDataBinding({
              groupKey: GENERAL_INPUTS,
              parameterKey: map.target_param_key,
              valueKey: VALUE,
              updateKey: VALUE,
              value: newValue,
              metaDataKey: metaDataKey,
              aliasesData: aliasesData,
            })
          );
          dispatch(setIsDirtyArresterTable(true));
        }
        else {
            skipped = skipped + 1;
        }
      });
      let deleteNodes = null;
      if (deleteEdgeSourceNodeIds.length > 0) {
        deleteNodes = deleteEdgeSourceNodeIds.map((nodeId) => { return nodeId.toString() })
      }
      if (sourceNodes.length > 0) {
        const nodeIds = sourceNodes.map((id) => { return { id: id.toString() } })
        createEdgesFunction(nodeIds, null, deleteNodes);
      }
    }
    dispatch(closeAutoBind());
    const message = getDisplayMessage(applied, skipped);
    displaySuccessSnackBar(message);
  }

  const autoBindClickHandler = () =>{
    dispatch(displayAutoBind({ includeAutoSaveDraft: false , callBackFunc: handleAutoBindResponse }))
  }

  return {
    selectedNode,
    isViewerRole,
    displayEdit,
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
    handleCurrentSharing,
    showCurrentSharing,
    handleCloseCurrentSharing,
    setEnergyFactor,
    energyFactor,
    onInsertValuesClick,
    isLoading,
    checkAllErrors,
    selectedArresterTableRecord,
    taskId,
    workSpaceId,
    tempInputMetaData,
    validationCheckCurrentParams,
    availableNodesForBinding,
    initArresterInputData,
    autoBindClickHandler,
    isArchivedOrPublished,
    label,
    studyResourceGroupId,
    currentSharingParam,
    insertValueToggle,
    toggleTableArresterWindow,
    saveEdgesInStorage,
    generateArresterData
  };
};
export default useArresterTable;

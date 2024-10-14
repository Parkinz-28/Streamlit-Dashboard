import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  AGGREGATOR,
  ALIAS_END,
  ALIAS_START,
  ARCHIVED,
  ARROWDOWN,
  ARROWUP,
  CIRCULAR_CONNECTION,
  EMPTY_VAL,
  FLOAT,
  OBJECT,
  STRING,
  EMPTY_VALUE,
  Arrester_Table_First_Step,
  Arrester_Table_Second_Step,
  INTEGRATOR
} from "@core/constants";
import { convertBindingValueToString, returnStringValue } from "@core/utilities/misc";
import useSnackBarService from "@core/utilities/useSnackBarService";
import useGenerateArresterData from "@core/utilities/arresterTableUtilities";
import { isDimensionsAllowed, getMetaDataKey } from "@core/utilities/dataModelUtilities";
import { setData, setToggleTableArresterWindow, setInitArresterInputData } from "@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { getAliasesData, resolveAliases } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import {
  removeBindingValueInControlPanel,
  updatedBindingValueInControlPanel,
  setAggregatorPanelDirty,
  updateNavigationNodeDetails,
  setSelectedNodeDetails,
  showVectorGenerator,
  setControlPanelDirty
} from "@pages/workflowManagement/components/store/workspaceSlice";
import { createSelector } from "@reduxjs/toolkit";
import useConfirmationService from "@core/utilities/useConfirmationService";

const useParameterInputDisplay = (props) => {
  const { groupKey, parameterKey, parameterDetails, initInputKeys } = props;
  const {  displayDefaultConfirmation } = useConfirmationService();

  const [parameterInputVal, setParameterInputVal] = useState("");
  // States for dataBinding
  const [displayEdit, setDisplayEdit] = useState(true);
  const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
  const [unitValue, setUnitValue] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [bindingItemData, setBindingItemData] = useState({});
  const [sourceNodeName, setSourceNodeName] = useState("");
  const [sourceNodeId, setSourceNodeId] = useState("");
  const [openArrester, setOpenArrester] = useState(false);
  // State for editModel
  const [showTextModel, setShowTextModel] = useState(false);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);//need to remove
  
  const getNodeInput = createSelector((state) => state.workspaceStore.canvas.selectedNode.Input , (nodeInput) => ({
      general_inputs: nodeInput.Input_jsonb["general_inputs"],
      sipl_and_lipl_inputs: nodeInput.Input_jsonb["sipl_and_lipl_inputs"],
      inputParamDetails: nodeInput.Input_jsonb,
      initParamObject: nodeInput.initInputValues,
      isDirty: nodeInput.IsInputDirty,
    })
  );
  const {general_inputs, sipl_and_lipl_inputs, inputParamDetails, initParamObject, isDirty} =  useSelector(getNodeInput);
    
  const getNodeDetails = createSelector(
    (state)=> state.workspaceStore.canvas.selectedNode?.nodeDetails,
    (nodeDetails) => ({
      label: nodeDetails?.data?.label,
      taskType: nodeDetails?.data?.taskType,
      taskId: nodeDetails?.data?.taskId,
      currentStatus: nodeDetails?.data?.current_status,
      studyResourceGroupId: nodeDetails?.data?.study_resource_group_id,
    })
  );

  const {label, taskType, taskId, currentStatus, studyResourceGroupId} = useSelector(getNodeDetails)
  
  const getSelectedNode = createSelector((state) => state.workspaceStore.canvas.selectedNode,(selectedNode)=>({
      inputMetaDataDetails: selectedNode.InputMetadata,
      additional_configuration: selectedNode.additional_configuration,
      panelNavigationData: selectedNode.panelNavigationData
    })
  );

  const {inputMetaDataDetails, additional_configuration, panelNavigationData} = useSelector(getSelectedNode);

  const isProjectArchived = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === ARCHIVED);
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);

  const getWorkSpaceSaveInfo = createSelector(
    (state) => state.workSpaceSaveInfo,
    (workSpaceSaveInfo) => ({
      workspaceOutdated: workSpaceSaveInfo.workspaceOutdated,
      outdatedPopup: workSpaceSaveInfo.outdatedPopup,
    })
  );

  const { workspaceOutdated, outdatedPopup} = useSelector(getWorkSpaceSaveInfo);

  const getWorkSpaceStore = createSelector(
    (state) => state.workspaceStore,
    (workSpaceStore) => ({
      isPublished: workSpaceStore.isPublished,
      confirmtionModalPopup: workSpaceStore.confirmtionModalPopup,
      isCanvasLocked: workSpaceStore.isCanvasLocked,
    })
  );

  const {isPublished, confirmtionModalPopup, isCanvasLocked} = useSelector(getWorkSpaceStore);

  const dispatch = useDispatch();
  const [, setSearchParams] = useSearchParams();
  const { t } = useTranslation();
  const isAggregatorPanel = taskType === AGGREGATOR[0];
  const {loading, generateArresterData} = useGenerateArresterData();
  const { displayErrorSnackBar } = useSnackBarService();
  let isVectorValidationRequired = isDimensionsAllowed(additional_configuration);

  useEffect(() => {
    setParameterInputVal(
      typeof initInputKeys === OBJECT
        ? returnStringValue(initInputKeys?.value)
        : EMPTY_VALUE
    );
  }, [initInputKeys]);

  const hasBinding = (item) => {
    return (
      item?.isFormulaGenerated ||
      item?.isBinding ||
      item?.isVectorGenerated
    );
  };

  const boundDataCallBack = (
    boundpath,
    sourceParamValue,
    sourceParamUnitValue,
    sourceNodeId,
    origin,
    setButtonLoader,
    name
  ) => {
    if (!isVectorValidationRequired) {
      isVectorValidationRequired = parameterDetails?.value?.InputParameterDimensionType === '1D' ||  parameterDetails?.value?.InputParameterDimensionType === '2D'
    }
    if (isNaN(sourceParamValue) && (sourceParamValue !== EMPTY_VAL || sourceParamValue?.includes(",") || sourceParamValue?.includes(";")) && !isVectorValidationRequired && parameterDetails?.value?.value_type === FLOAT) {
      displayErrorSnackBar(t("BindingDataTypeErrorMsg"));
      setButtonLoader(false);
      return;
    }

    setTimeout(() => {
      const checkCircular = sessionStorage.getItem(CIRCULAR_CONNECTION);
      let allBindingKeys = Object.keys(inputMetaDataDetails?.aliases)
      const editBindingKey = bindingItemData?.value?.value?.split("[[").join("").split("]]").join("")

      let metaDataKey = getMetaDataKey(inputMetaDataDetails);

      if (allBindingKeys && editBindingKey) {
        allBindingKeys.forEach((data) => {
          if (data === editBindingKey) {
            metaDataKey = data
          }
        })
      }

      const aliasesData = {
        sourceNodeId: parseInt(sourceNodeId),
        path: boundpath,
        sourceValue:
          sourceParamValue === EMPTY_VAL || sourceParamValue === null
            ? null
            : ((sourceParamValue.includes(",") || sourceParamValue.includes(";")) || isNaN(sourceParamValue))
            ? sourceParamValue
            : parseFloat(sourceParamValue),
        origin: origin,
        sourceUnit: sourceParamUnitValue,
        valueType: parameterDetails?.value?.value_type,
        name: name
      };

      const newValue = {
        value: `[[${metaDataKey}]]`
      };

      setButtonLoader(false);
      if (checkCircular === "false" || checkCircular === null) {
        dispatch(
          updatedBindingValueInControlPanel({
            groupKey: groupKey,
            parameterKey: parameterKey,
            valueKey: "value",
            updateKey: "value",
            value: newValue,
            metaDataKey: metaDataKey,
            aliasesData: aliasesData,
          })
        );
        setOpenDataBindingDialog(false);
        setUnitValue([]);
      }
    }, 10);
  };

  const handleDataBinding = () => {
    setOpenDataBindingDialog(true);
  };

  const handleBinidngBtnClick = (parameter) => {
    if (
      parameter?.value !== null &&
      parameter?.value !== undefined &&
      !(parameter?.value?.value_type === FLOAT || parameter?.value?.value_type === STRING)
    ) {
      displayErrorSnackBar(t("BindingDataTypeErrorMsg"));
    } else {
      setBindingItemData({});
      setSourceNodeName("");
      setSourceNodeId("");
      handleDataBinding();
      const selectedUnitVal = parameter?.guiunit?.value;
      parameter?.guiunit?.options.map((val, index) => {
        setUnitValue((prevValue) => [
          ...prevValue,
          { id: index, label: val, selected: selectedUnitVal === val && true },
        ]);
      });
    }
  };

  const sourceNodeDetails = (item) => {
    const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
    const result = workSpaceNodes?.find((data) => {
      return data?.id == aliaseData?.sourceNodeId;
    });
    return result;
  };

  const handleBindingRightClick = (event, item,paramDetails) => {
    event.preventDefault();
    const selectedUnitVal = item?.guiunit;
    let result = sourceNodeDetails(item);
    setSourceNodeName(result?.data?.label);
    setSourceNodeId(result?.data?.id);

    paramDetails?.guiunit?.options.map((val, index) => {
      setUnitValue((prevValue) => [
        ...prevValue,
        { id: index, label: val, selected: selectedUnitVal === val && true },
      ]);
    });

    setAnchorEl(event.target.parentElement);
    if(result === undefined){
      setDisplayEdit(false);
    }
    const bindingItem = {
        value:item
    }
    setBindingItemData(bindingItem);
  };

  const onEditBindingHandler = () => {
    setOpenDataBindingDialog(true);
  };

  const boundedValue = (item) => {
    if (item?.isVectorGenerated) {
      return item?.value;
    }
    let outPut;
    const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
    outPut = convertBindingValueToString(aliaseData?.sourceValue);
    return outPut;
  };

  const onDeleteBindingHandler = () => {
    if (taskType === AGGREGATOR[1]) {
      dispatch(setAggregatorPanelDirty(true));
    }
    dispatch(
      removeBindingValueInControlPanel({
        groupKey: groupKey,
        parameterKey: parameterKey,
        valueKey: "value",
        updateKey: "value",
        valueToBeDeleted: bindingItemData?.value?.value
          ?.replace(ALIAS_START, "")
          .replace(ALIAS_END  , ""),
      })
    );
    setUnitValue([]);
  };

  // Common function for navigation logic
  const handleBindedNodeNavigation = (selectedNodeData) => {
    setSearchParams({
        expand: selectedNodeData?.data?.label?.toLowerCase(),
        id: selectedNodeData?.data?.id
    });
    dispatch(setSelectedNodeDetails(selectedNodeData));
    dispatch(setAggregatorPanelDirty(false));
    dispatch(setControlPanelDirty(false));
  };

  // Handle binding navigation
  const handleBindNavigation = (e, item) => {
    const selectedNodeData = sourceNodeDetails(item);

    if (selectedNodeData === undefined) {
        displayErrorSnackBar(t("SourceIsMissingErrorMsg"));
        return;
    }

    if (isDirty) {
        displayDefaultConfirmation({
            message: "AggregatorDirtyWarningMsg",
            onSubmitCallBackFn: () => handleBindedNodeNavigation(selectedNodeData)
        });
    } else {
        handleBindedNodeNavigation(selectedNodeData);
    }
  };

  //control panel navigation
  const keyDownHandler = (event, parameterKey) => {
    const isBoundedTextBox = (paramKey) =>{
      return  initParamObject[paramKey].isBinding || initParamObject[paramKey].isVectorGenerated  || initParamObject[paramKey].isFormulaGenerated 
    }
    const getNextElement = (currentPosition) => {
      let nextSequenceNo = 1;
      if (event.key === ARROWDOWN)
        nextSequenceNo = currentPosition.sequenceNo + 1
      if (event.key === ARROWUP)
        nextSequenceNo = currentPosition.sequenceNo - 1

      const nextPosition = panelNavigationData.find((parameter) => parameter.sequenceNo === nextSequenceNo);
      if (nextPosition) {
        let elementId = nextPosition ? nextPosition.textKey + '-input1-input' : '';
        let element = document.getElementById(elementId);
        if (element?.readOnly || element?.disabled || isBoundedTextBox(nextPosition.textKey)) {
          getNextElement(nextPosition)
        }
        else {
          if (element !== null) {
            setTimeout(function () { element.focus(); element.select(); }, 100);
          }
        }
      }
    }
    const currentPosition = panelNavigationData.find((parameter)=> parameter.textKey === parameterKey );
    getNextElement(currentPosition);
  };

  //get the completed bounded path
  const boundedPathValue = (item) => {
    const result = sourceNodeDetails(item);
    const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
    const value = convertBindingValueToString(aliaseData?.sourceValue);
    if(aliaseData?.origin === INTEGRATOR[0]) {
      if(aliaseData?.sourcePath) {
        return `${result?.data?.label}.${aliaseData?.sourcePath}(${value} ${aliaseData?.sourceValue === null ? "" : aliaseData?.sourceUnit})`
      } else {
        return `${result?.data?.label}.${aliaseData?.name}(${value} ${aliaseData?.sourceValue === null ? "" : aliaseData?.sourceUnit})`
      }
    } else {
      return `${result?.data?.label}.${(aliaseData?.name)?aliaseData?.name:aliaseData?.path}(${value} ${aliaseData?.sourceValue === null ? "" : aliaseData?.sourceUnit})`
    } 
  };

  const handleArresterTableDialogPopup = () => {
    setOpenArrester(false);
  };

  const handleArresterBtnClick = (page) => {
    dispatch(setInitArresterInputData(JSON.parse(JSON.stringify(initParamObject))));
    if (page === Arrester_Table_First_Step) {
      dispatch(setToggleTableArresterWindow(false));
    } else if (page === Arrester_Table_Second_Step) {
      if (
        initParamObject?.Uc?.value !== EMPTY_VALUE &&
        (initParamObject?.Uc?.isBinding &&
          (resolveAliases(initParamObject?.Uc?.value,inputMetaDataDetails,"sourceValue") !== null) 
          && (resolveAliases(initParamObject?.Uc?.value,inputMetaDataDetails,"sourceValue") !== EMPTY_VALUE))
      ) {
        generateArresterData(
          general_inputs,
          inputMetaDataDetails,
          sipl_and_lipl_inputs
        );
        dispatch(setToggleTableArresterWindow(true));
      }else if(initParamObject?.Uc?.value !== EMPTY_VALUE && !initParamObject?.Uc?.isBinding){
        generateArresterData(
          general_inputs,
          inputMetaDataDetails,
          sipl_and_lipl_inputs
        );
        dispatch(setToggleTableArresterWindow(true));
      }
    }
    dispatch(setData({ input: inputParamDetails, inputMetadata: inputMetaDataDetails?.aliases }));
    setOpenArrester(true);
  };

  const handleShowVectorGenerator = () => {
    dispatch(showVectorGenerator());
  };

  return {
    setSourceNodeId,
    sourceNodeId,
    handleShowVectorGenerator,
    displayEdit,
    parameterInputVal,
    setParameterInputVal,
    openDataBindingDialog,
    setOpenDataBindingDialog,
    unitValue,
    setUnitValue,
    hasBinding,
    boundDataCallBack,
    handleBinidngBtnClick,
    parameterDetails,
    handleBindingRightClick,
    anchorEl,
    setAnchorEl,
    onEditBindingHandler,
    bindingItemData,
    setBindingItemData,
    isAggregatorPanel,
    boundedValue,
    onDeleteBindingHandler,
    showTextModel,
    setShowTextModel,
    workSpaceNodes,
    sourceNodeName,
    setSourceNodeName,
    handleBindNavigation,
    keyDownHandler,
    boundedPathValue,
    handleArresterBtnClick,
    openArrester,
    handleArresterTableDialogPopup,
    loading,
    isProjectArchived,
    inputMetaDataDetails,
    isPublished,
    workspaceOutdated,
    initParamObject,
    initInputKeys,
    isCanvasLocked,
    label,
    taskId,
    currentStatus,
    studyResourceGroupId,
    isViewerRole,
    outdatedPopup
  };
};
export default useParameterInputDisplay;

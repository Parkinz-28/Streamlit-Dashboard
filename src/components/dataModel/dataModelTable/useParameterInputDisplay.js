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
  EMPTY_VALUE
} from "@core/constants";
import { convertBindingValueToString, returnStringValue } from "@core/utilities/misc";
import useSnackBarService from "@core/utilities/useSnackBarService";
import useGenerateArresterData from "@core/utilities/arresterTableUtilities";
import { isDimensionsAllowed } from "@core/utilities/dataModelUtilities";
import { setData, setToggleTableArresterWindow, setInitArresterInputData } from "@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { getAliasesData, resolveAliases } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import {
  removeBindingValueInControlPanel,
  updatedBindingValueInControlPanel,
  setAggregatorPanelDirty,
  updateNavigationNodeDetails,
  setSelectedNodeDetails,
  showVectorGenerator
} from "@pages/workflowManagement/components/store/workspaceSlice";
import { setIsAggregatorPanelOpen } from "@pages/workflowManagement/workspaceManagementSlice";

const useParameterInputDisplay = (props) => {
  const { groupKey, parameterKey, parameterDetails, initInputKeys } = props;

  const [sourceNodeId,setSourceNodeId] = useState("");
  // States for Input
  const [tempText, setTempText] = useState("");
  // States for dataBinding
  const [displayEdit, setDisplayEdit] = useState(true);
  const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
  const [unitValue, setUnitValue] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [bindingItemData, setBindingItemData] = useState({});
  const [sourceNodeName, setSourceNodeName] = useState("");
  const [openArrester, setOpenArrester] = useState(false);
  // State for editModel
  const [showTextModel, setShowTextModel] = useState(false);
  
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);//need to remove
  const general_inputs = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.Input_jsonb['general_inputs']);
  const sipl_and_lipl_inputs = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.Input_jsonb['sipl_and_lipl_inputs']);
  const inputParamDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.Input_jsonb);
  const initParamObject = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.initInputValues);
  const {label, taskType, taskId, currentStatus, studyResourceGroupId} = useSelector((state) => {
    const nodeDetails = state.workspaceStore.canvas.selectedNode?.nodeDetails;
    return {
      label: nodeDetails.data?.label,
      taskType: nodeDetails.data?.taskType,
      taskId: nodeDetails.data?.taskId,
      currentStatus: nodeDetails.data?.current_status,
      studyResourceGroupId: nodeDetails?.data?.study_resource_group_id,
    };
  });
  const inputMetaDataDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata);
  const isDirty = useSelector((state) => state.workspaceStor?.canvas.selectedNode.Input?.IsInputDirty);
  const confirmtionModalPopup = useSelector((state) => state.workspaceStore.confirmtionModalPopup);
  const saveEdgesInStorage = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.saveEdgesInStorage);
  const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
  const isProjectArchived = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === ARCHIVED);
  const additional_configuration = useSelector((state) =>state.workspaceStore.canvas.selectedNode.additional_configuration);
  const isCanvasLocked = useSelector((store) => store.workspaceStore.isCanvasLocked);
  const isAggregatorPanelOpen = useSelector((store) => store.workSpaceSaveInfo.isAggregatorPanelOpen);
  const deleteEdgesFunction = useSelector((store) => store.workSpaceSaveInfo.deleteEdgesFunction);
  const panelNavigationData = useSelector((store) => store.workspaceStore.canvas.selectedNode.panelNavigationData);
  
  const dispatch = useDispatch();
  const [, setSearchParams] = useSearchParams();
  const { t } = useTranslation();
  const isAggregatorPanel = taskType === AGGREGATOR[0];
  const {loading, generateArresterData} = useGenerateArresterData();
  const { displayErrorSnackBar } = useSnackBarService();
  let isVectorValidationRequired = isDimensionsAllowed(additional_configuration);

  useEffect(() => {
    setTempText(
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
    name,
    setButtonLoader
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
      const checkCircular = sessionStorage.getItem(CIRCULAR_CONNECTION)
      let allBindingKeys = Object.keys(inputMetaDataDetails?.aliases)
      const editBindingKey = bindingItemData?.value?.value?.split("[[").join("").split("]]").join("")

      let metaDataKey =
        Object.keys(inputMetaDataDetails?.aliases || {})?.length === 0
          ? "V1"
          : `V${parseInt(
            Object.keys(inputMetaDataDetails?.aliases)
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

  const sourceNodePathName = (item) => {
    const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
    const result = workSpaceNodes?.find((data) => {
      return data?.id == aliaseData?.sourceNodeId;
    });
    return result;
  };

  const handleBindingRightClick = (event, item,paramDetails) => {
    event.preventDefault();
    const selectedUnitVal = item?.guiunit;
    let result = sourceNodePathName(item);
    setSourceNodeName(result?.data?.label);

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
    setSourceNodeId(sourceNodePathName(item)?.id)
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
    deleteEdgesFunction(sourceNodeId)
    setUnitValue([]);
  };

  const handleBindNavigation = (e, item) => {
    if(isDirty){
      const selectedNodeData = sourceNodePathName(item);
      if(selectedNodeData === undefined){
        displayErrorSnackBar(t("SourceIsMissingErrorMsg"));
      } else{
        confirmtionModalPopup();
        dispatch(updateNavigationNodeDetails(selectedNodeData));
      }
    }else{
      if(isAggregatorPanelOpen){
        dispatch(setIsAggregatorPanelOpen(false));
      }
      const selectedNodeData = sourceNodePathName(item);
      if(selectedNodeData === undefined){
        displayErrorSnackBar(t("SourceIsMissingErrorMsg"));
      } else{
        dispatch(setSelectedNodeDetails(selectedNodeData));
        setSearchParams({expand: selectedNodeData?.data?.label?.toLowerCase(), id: selectedNodeData?.data?.id});
      }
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
    const result = sourceNodePathName(item);
    const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
    const value = convertBindingValueToString(aliaseData?.sourceValue);
    return `${result?.data?.label}.${(aliaseData?.name)?aliaseData?.name:aliaseData?.path}(${value} ${aliaseData?.sourceValue === null ? "" : aliaseData?.sourceUnit})`
  };

  const handleArresterTableDialogPopup = () => {
    setOpenArrester(false);
  };

  const handleArresterBtnClick = (page) => {
    dispatch(setInitArresterInputData(JSON.parse(JSON.stringify(initParamObject))));
    if (page === t("Arrester_Table_First_Step")) {
      dispatch(setToggleTableArresterWindow(false));
    } else if (page === t("Arrester_Table_Second_Step")) {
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
    saveEdgesInStorage();
  };

  const handleShowVectorGenerator = () => {
    dispatch(showVectorGenerator());
  };

  return {
    handleShowVectorGenerator,
    displayEdit,
    tempText,
    setTempText,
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
    studyResourceGroupId
  };
};
export default useParameterInputDisplay;

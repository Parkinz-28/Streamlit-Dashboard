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
  MMT_TASKID,
  OBJECT,
  STRING,
  EMPTY_VALUE
} from "@core/constants";
import useSnackBarService from "@core/utilities/useSnackBarService";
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
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { setIsAggregatorPanelOpen } from "@pages/workflowManagement/workspaceManagementSlice";
import { convertBindingValueToString, returnStringValue } from "@core/utilities/misc";
import useGenerateArresterData from "@core/utilities/arresterTableUtilities";
import { isDimensionsAllowed } from "@core/utilities/dataModelUtilities";
const useParameterInputDisplay = (props) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { displayErrorSnackBar } = useSnackBarService();
  const { t } = useTranslation();
  const { groupKey, parameterKey, defaultValue, parameterDetails, initInputKeys } = props;
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
  const availableNodesForBinding = workSpaceNodes?.filter((e) => e?.id !== selectedTaskNodeDetails?.id);
  const [sourceNodeId,setSourceNodeId] = useState("")
  const workSpaceId = useSelector(
    (state) => state.workspaceStore.canvas.workSpace.workspaceId
  );
  const {loading, generateArresterData} = useGenerateArresterData();
  const general_inputs = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode.Input.Input_jsonb['general_inputs']
  );
  const sipl_and_lipl_inputs = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode.Input.Input_jsonb['sipl_and_lipl_inputs']
  );
  const lipl_formula = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode.Input.initInputValues?.LIPL?.value
  )
  const sipl_formula = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode.Input.initInputValues?.SIPL?.value
  )
  const inputParamDetails = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode.Input.Input_jsonb
  );
  const initParamObject = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode.Input.initInputValues
  );
  const inputMetaDataDetails = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.InputMetadata
  );
  const workSpaceSliceInfo = useSelector(
    (state) => state.workspaceStore
)
const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
  const formulaExpressionValues = useSelector((state) => state.formulasStore.expressions);
  const isProjectArchived = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === ARCHIVED);
  const additional_configuration = useSelector((state) =>state.workspaceStore.canvas.selectedNode.additional_configuration);
  const isVectorValidationRequired = isDimensionsAllowed(additional_configuration);
  const isCanvasLocked = useSelector((store) => store.workspaceStore.isCanvasLocked);

  const dispatch = useDispatch();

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
  const isAggregatorPanel =
    selectedTaskNodeDetails?.data?.taskType === AGGREGATOR[0];
  const isMMTNode =  MMT_TASKID?.includes(selectedTaskNodeDetails?.data?.taskId);
  const isAggregatorPanelOpen = useSelector((store) => store.workSpaceSaveInfo.isAggregatorPanelOpen);
  const deleteEdgesFunction = useSelector((store) => store.workSpaceSaveInfo.deleteEdgesFunction)
  const panelNavigationData = useSelector((store) => store.workspaceStore.canvas.selectedNode.panelNavigationData)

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
    data,
    boundpath,
    sourceParamValue,
    sourceParamUnitValue,
    sourceNodeId,
    taskName,
    origin,
    name
  ) => { 
    if (isNaN(sourceParamValue) && (sourceParamValue !== EMPTY_VAL || sourceParamValue?.includes(",") || sourceParamValue?.includes(";")) && !isVectorValidationRequired && parameterDetails?.value?.value_type === FLOAT) {
      displayErrorSnackBar(t("BindingDataTypeErrorMsg"));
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
    // Unit Conversion may require in future so ot removeing this code.
    // if(aliaseData?.sourceValue && aliaseData?.sourceValue !== EMPTY_VAL && !isNaN(item?.value?.unit_conversion?.operand) && item?.value?.unit_conversion?.operator !== undefined && item?.value?.unit_conversion?.operator !== "" && item?.value?.unit_conversion?.operand !== undefined && item?.value?.unit_conversion?.operand !== ""){
    //     try{
    //         outPut = evaluate(aliaseData.sourceValue + item?.value?.unit_conversion?.operator + parseFloat(item?.value?.unit_conversion?.operand));
    //     }catch(error){
    //     };
    // }else{
    outPut = convertBindingValueToString(aliaseData?.sourceValue);
    //}
    return outPut;
  };

  const onDeleteBindingHandler = () => {
    if (selectedTaskNodeDetails?.data?.taskType === AGGREGATOR[1]) {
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
    let isDirty = workSpaceSliceInfo?.canvas?.selectedNode?.Input.IsInputDirty
    if(isDirty){
      const selectedNodeData = sourceNodePathName(item);
      if(selectedNodeData === undefined){
        displayErrorSnackBar(t("SourceIsMissingErrorMsg"));
      } else{
        workSpaceSliceInfo?.confirmtionModalPopup();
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
        setSearchParams({});
        dispatch(setSelectedNodeDetails(selectedNodeData));
        setSearchParams({expand: selectedNodeData?.data?.label?.toLowerCase()});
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
          inputMetaDataDetails?.aliases,
          sipl_and_lipl_inputs
        );
        dispatch(setToggleTableArresterWindow(true));
      }else if(initParamObject?.Uc?.value !== EMPTY_VALUE && !initParamObject?.Uc?.isBinding){
        generateArresterData(
          general_inputs,
          inputMetaDataDetails?.aliases,
          sipl_and_lipl_inputs
        );
        dispatch(setToggleTableArresterWindow(true));
      }
    }
    dispatch(setData({ input: inputParamDetails, inputMetadata: inputMetaDataDetails?.aliases }));
    setOpenArrester(true);
    getCanvasDetails.saveEdgesInStorage();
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
    selectedTaskNodeDetails,
    parameterDetails,
    handleBindingRightClick,
    anchorEl,
    setAnchorEl,
    onEditBindingHandler,
    bindingItemData,
    setBindingItemData,
    isAggregatorPanel,
    isMMTNode,
    boundedValue,
    onDeleteBindingHandler,
    showTextModel,
    setShowTextModel,
    workSpaceNodes,
    workSpaceId,
    sourceNodeName,
    setSourceNodeName,
    handleBindNavigation,
    keyDownHandler,
    boundedPathValue,
    lipl_formula,
    sipl_formula,
    formulaExpressionValues,
    handleArresterBtnClick,
    openArrester,
    handleArresterTableDialogPopup,
    setSearchParams,
    loading,
    isProjectArchived,
    availableNodesForBinding,
    inputMetaDataDetails,
    isPublished,
    workspaceOutdated,
    initParamObject,
    initInputKeys,
    isCanvasLocked
  };

};
export default useParameterInputDisplay;

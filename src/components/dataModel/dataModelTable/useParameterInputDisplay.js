import {
  AGGREGATOR,
  ALIAS_END,
  ALIAS_START,
  ARCHIVED,
  ARROWDOWN,
  ARROWUP,
  ASCENDING,
  CIRCULAR_CONNECTION,
  DESCENDING,
  EMPTY_VAL,
  FLOAT,
  MMT_TASKID,
  OBJECT,
  STRING,
  INTEGRATOR
} from "@core/constants";
import { currentParameterDownAndUpOrder, getNextUpAndDownGroupParam } from "@core/utilities/dataModelUtilities";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { setData, setToggleTableArresterWindow } from "@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { getAliasesData } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import {
  removeBindingValueInControlPanel,
  updatedBindingValueInControlPanel,
  setAggregatorPanelDirty,
  updateNavigationNodeDetails,
  setSelectedNodeDetails,
  showVectorGenerator
} from "@pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { setIsAggregatorPanelOpen } from "@pages/workflowManagement/useWorkspaceManagementSlice";
import { convertBindingValueToString } from "@core/utilities/misc";
import useGenerateArresterData from "@core/utilities/arresterTableUtilities";

const useParameterInputDisplay = (props) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { displayErrorSnackBar } = useSnackBarService();
  const { t } = useTranslation();
  const { groupKey, parameterKey, defaultValue, parameterDetails } = props;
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
      state.workspaceStore.canvas.selectedNode.Input.Input_jsonb['inputs']?.LIPL?.value?.value
  )
  const sipl_formula = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode.Input.Input_jsonb['inputs']?.SIPL?.value?.value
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
  const isVectorValidationRequired = useSelector((state) =>state.workspaceStore.canvas.selectedNode.isVectorValidationRequired);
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
  const isMMTNode = selectedTaskNodeDetails?.data?.taskId === MMT_TASKID;
  const isAggregatorPanelOpen = useSelector((store) => store.workSpaceSaveInfo.isAggregatorPanelOpen);
  const deleteEdgesFunction = useSelector((store) => store.workSpaceSaveInfo.deleteEdgesFunction)

  useEffect(() => {
    setTempText(
      typeof defaultValue === OBJECT && defaultValue?.some(Array.isArray)
        ? defaultValue?.map((subArray) => subArray.join(",")).join(";")
        : defaultValue?.toString()
    );
  }, [defaultValue]);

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
    origin
  ) => { 
    if (isNaN(sourceParamValue) && sourceParamValue !== EMPTY_VAL && !isVectorValidationRequired && parameterDetails?.value?.value_type === FLOAT) {
      displayErrorSnackBar(t("BindingDataTypeErrorMsg"));
      return;
    }

    let pathWithOutNodeLabel;

    if(origin !== INTEGRATOR[0]){
      if (taskName !== "" && taskName !== undefined) {
        let taskIndex = boundpath.indexOf(taskName);
        if (taskIndex !== -1) {
          pathWithOutNodeLabel = boundpath.slice(taskIndex + taskName.length);
        }
        let index = pathWithOutNodeLabel.indexOf(".");
        if (index !== -1) {
          pathWithOutNodeLabel =
            pathWithOutNodeLabel.slice(0, index) +
            pathWithOutNodeLabel.slice(index + 1); // Removes the character at the found index
        }
      }
    } else{
      pathWithOutNodeLabel =  boundpath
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
        path: pathWithOutNodeLabel,
        sourceValue:
          sourceParamValue === EMPTY_VAL || sourceParamValue === null
            ? null
            : ((sourceParamValue.includes(",") || sourceParamValue.includes(";")) || isNaN(sourceParamValue))
            ? sourceParamValue
            : parseFloat(sourceParamValue),
        origin: origin,
        sourceUnit: sourceParamUnitValue,
        valueType: parameterDetails?.value?.value_type
      };

      const newValue = {
        value: `[[${metaDataKey}]]`,
        unit_conversion: {
          operator: data?.targetUnitOperatorValue
            ? data?.targetUnitOperatorValue
            : "",
          operand: data?.targetUnitValue
            ? data?.targetUnitValue
            : data?.targetUnitValue === 0
              ? 0
              : "",
          targetUnitValue: data?.Unit ? data?.Unit : "",
        },
      };
      if (selectedTaskNodeDetails?.data?.taskType === AGGREGATOR[1]) {
        dispatch(setAggregatorPanelDirty(true));
      }

      if (!checkCircular) {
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

  const handleBindingRightClick = (event, item) => {
    event.preventDefault();
    const selectedUnitVal = item?.guiunit?.value;
    item?.guiunit?.options.map((val, index) => {
      setUnitValue((prevValue) => [
        ...prevValue,
        { id: index, label: val, selected: selectedUnitVal === val && true },
      ]);
    });
    setAnchorEl(event.target.parentElement);
    let result = sourceNodePathName(item);
    setSourceNodeName(result?.data?.label);
    if(result === undefined){
      setDisplayEdit(false);
    }
    setSourceNodeId(sourceNodePathName(item)?.id)
    setBindingItemData(item);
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
          .replace(ALIAS_END, ""),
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
  const keyDownHandler = (event, groupKey) => {
    let resultParamPath;
    if (event.key === ARROWDOWN) {
      resultParamPath = currentParameterDownAndUpOrder(groupKey, parameterDetails?.order, ASCENDING, inputParamDetails);
      if (Object.keys(resultParamPath).length === 0) {
        resultParamPath = getNextUpAndDownGroupParam(groupKey, ASCENDING, inputParamDetails);
      }
    }
    if (event.key === ARROWUP) {
      resultParamPath = currentParameterDownAndUpOrder(groupKey, parameterDetails?.order, DESCENDING, inputParamDetails);
      if (Object.keys(resultParamPath).length === 0) {
        resultParamPath = getNextUpAndDownGroupParam(groupKey, DESCENDING, inputParamDetails);
      }
    }
    let elementId = resultParamPath ? resultParamPath + '-input1-input' : '';
    let element = document.getElementById(elementId);
    if (element !== null) {
      setTimeout(function () { element.focus(); element.select(); }, 100);
    }
  };

  //get the completed bounded path
  const boundedPathValue = (item) => {
    const result = sourceNodePathName(item);
    const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
    const value = convertBindingValueToString(aliaseData?.sourceValue);
    return `${result?.data?.label}.${aliaseData?.path}(${value} ${aliaseData?.sourceValue === null ? "" : aliaseData?.sourceUnit})`
  };

  const handleArresterTableDialogPopup = () => {
    setOpenArrester(false);
  };

  const handleArresterBtnClick = (page) => {
    if (page === t("Arrester_Table_First_Step")) {
      dispatch(setToggleTableArresterWindow(false));
    } else if (page === t("Arrester_Table_Second_Step")) {
      generateArresterData(general_inputs, inputMetaDataDetails?.aliases, sipl_and_lipl_inputs);
      dispatch(setToggleTableArresterWindow(true));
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
    initParamObject
  };

};
export default useParameterInputDisplay;

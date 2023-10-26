import {
  AGGREGATOR,
  ALIAS_END,
  ALIAS_START,
  ARCHIVED,
  ARROWDOWN,
  ARROWUP,
  ASCENDING,
  DESCENDING,
  EMPTY_VAL,
  FLOAT,
  MMT_TASKID,
  OBJECT,
} from "core/constants";
import { getToken } from "core/services/authService/authService";
import { getArresterData } from "core/services/executionService/ArresterUtils";
import { flattenJSON, getFilterdData } from "core/utilities/arresterTableUtilities";
import { currentParameterDownAndUpOrder, getNextUpAndDownGroupParam } from "core/utilities/dataModelUtilities";
import useSnackBarService from "core/utilities/useSnackBarService";
import { setCurrentSharingParams, setData, setGenerateArresterData, setSelectedRecord, setToggleTableArresterWindow } from "pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { getAliasesData } from "pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import {
  removeBindingValueInControlPanel,
  updatedBindingValueInControlPanel,
  setAggregatorPanelDirty,
  updateNavigationNodeDetails,
  setSelectedNodeDetails
} from "pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { useMsal } from "@azure/msal-react";
import { pythonUtilityApiRequest } from "core/services/authService/authConfig";
import { setIsAggregatorPanelOpen } from "pages/workflowManagement/useWorkspaceManagementSlice";

const useParameterInputDisplay = (props) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { displayErrorSnackBar } = useSnackBarService();
  const { t } = useTranslation();
  const { instance } = useMsal();
  const { groupKey, parameterKey, defaultValue } = props;
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
  const availableNodesForBinding = workSpaceNodes.filter((e) => e?.id !== selectedTaskNodeDetails?.id);
  const [sourceNodeId,setSourceNodeId] = useState("")
  const workSpaceId = useSelector(
    (state) => state.workspaceStore.canvas.workSpace.workspaceId
  );
  const parameterDetails = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode.Input.Input_jsonb[
      groupKey
      ][parameterKey]
  );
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
  const inputMetaDataDetails = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.InputMetadata
  );
  const workSpaceSliceInfo = useSelector(
    (state) => state.workspaceStore
)
  const defaultValueDetails = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode.Input.default_Value
  );
  const formulaExpressionValues = useSelector((state) => state.formulasStore.expressions);
  const isProjectArchived = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === ARCHIVED);
  const dispatch = useDispatch();

  // States for Input
  const [tempText, setTempText] = useState("");

  // States for dataBinding
  const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
  const [unitValue, setUnitValue] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [bindingItemData, setBindingItemData] = useState({});
  const [sourceNodeName, setSourceNodeName] = useState("");
  const [openArrester, setOpenArrester] = useState(false);
  // State for editModel
  const [showTextModel, setShowTextModel] = useState(false);
  const [loading, setLoading] = useState(false);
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
      item?.value?.isFormulaGenerated ||
      item?.value?.isBinding ||
      item?.value?.isVectorGenerated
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
    if (isNaN(sourceParamValue) && sourceParamValue !== EMPTY_VAL) {
      displayErrorSnackBar(t("BindingDataTypeErrorMsg"));
      return;
    }
    setOpenDataBindingDialog(false);
    let pathWithOutNodeLabel;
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

    let allBindingKeys = Object.keys(inputMetaDataDetails?.aliases)
    const editBindingKey = bindingItemData?.value?.value?.split("[[").join("").split("]]").join("")

    let  metaDataKey =
    Object.keys(inputMetaDataDetails?.aliases || {})?.length === 0
      ? "V1"
      : `V${parseInt(
        Object.keys(inputMetaDataDetails?.aliases)
          ?.pop()
          ?.replace("V", "")
      ) + 1
      }`;

    if (allBindingKeys && editBindingKey) {
      allBindingKeys.map((data) => {
        if(data === editBindingKey){
          metaDataKey = data
        }
      })      
    }

    const aliasesData = {
      sourceNodeId: parseInt(sourceNodeId),
      path: pathWithOutNodeLabel,
      sourceValue: sourceParamValue,
      origin: origin,
      sourceUnit: sourceParamUnitValue,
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
    setUnitValue([]);
  };

  const handleDataBinding = () => {
    setOpenDataBindingDialog(true);
  };

  const handleBinidngBtnClick = (parameter) => {
    if (
      parameter?.value !== null &&
      parameter?.value !== undefined &&
      parameter?.value?.value_type !== FLOAT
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
    const aliaseData = getAliasesData(item?.value?.value, inputMetaDataDetails);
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
    setSourceNodeName(sourceNodePathName(item)?.data?.label);
    setSourceNodeId(sourceNodePathName(item)?.id)
    setBindingItemData(item);
  };

  const onEditBindingHandler = () => {
    setOpenDataBindingDialog(true);
  };

  const boundedValue = (item) => {

    if (item?.value?.isVectorGenerated) {
      return item?.value?.value;
    }
    let outPut;
    const aliaseData = getAliasesData(item?.value?.value, inputMetaDataDetails);
    // Unit Conversion may require in future so ot removeing this code.
    // if(aliaseData?.sourceValue && aliaseData?.sourceValue !== EMPTY_VAL && !isNaN(item?.value?.unit_conversion?.operand) && item?.value?.unit_conversion?.operator !== undefined && item?.value?.unit_conversion?.operator !== "" && item?.value?.unit_conversion?.operand !== undefined && item?.value?.unit_conversion?.operand !== ""){
    //     try{
    //         outPut = evaluate(aliaseData.sourceValue + item?.value?.unit_conversion?.operator + parseFloat(item?.value?.unit_conversion?.operand));
    //     }catch(error){
    //     };
    // }else{
    outPut =
      aliaseData?.sourceValue?.toString().length > 0
        ? aliaseData?.sourceValue
        : EMPTY_VAL;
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
      workSpaceSliceInfo?.confirmtionModalPopup();
      dispatch(updateNavigationNodeDetails(selectedNodeData));
    }else{
      if(isAggregatorPanelOpen){
        dispatch(setIsAggregatorPanelOpen(false));
      }
      setSearchParams({});
      const selectedNodeData = sourceNodePathName(item);
      dispatch(setSelectedNodeDetails(selectedNodeData));
      setSearchParams({expand: selectedNodeData?.data?.label?.toLowerCase()});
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
    const aliaseData = getAliasesData(item?.value?.value, inputMetaDataDetails);
    return `${result?.data?.label}.${aliaseData?.path}(${aliaseData?.sourceValue ? aliaseData?.sourceValue : EMPTY_VAL} ${aliaseData?.sourceUnit})`
  };

  const handleArresterTableDialogPopup = () => {
    setOpenArrester(false);
  };
  const generateArresterData = () => {
    let payload = flattenJSON(general_inputs, inputMetaDataDetails?.aliases);
    let currentSharingFilterData = [];
    dispatch(setSelectedRecord());
    setLoading(true);
    getToken(instance, pythonUtilityApiRequest).then((data) => {
      let token = data?.accessToken;
      getArresterData(token, payload).then((response) => {
        if (response?.data?.error) {
          setLoading(false);
          displayErrorSnackBar(response?.data?.error);
        } else {
          setLoading(false);
          let arresterTable = response?.data;
          getFilterdData(general_inputs, currentSharingFilterData);
          getFilterdData(sipl_and_lipl_inputs, currentSharingFilterData);
          dispatch(setCurrentSharingParams(currentSharingFilterData));
          dispatch(setGenerateArresterData(arresterTable));
          dispatch(setToggleTableArresterWindow(true));
        }
      });
    });
  }

  const handleArresterBtnClick = (page) => {
    if (page === t("Arrester_Table_First_Step")) {
      dispatch(setToggleTableArresterWindow(false));
    } else if (page === t("Arrester_Table_Second_Step")) {
      generateArresterData();
      dispatch(setToggleTableArresterWindow(true));
    }
    dispatch(setData({ input: inputParamDetails, inputMetadata: inputMetaDataDetails?.aliases }));
    setOpenArrester(true);
  };
  return {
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
    isPublished
  };

};
export default useParameterInputDisplay;

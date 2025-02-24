import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  AGGREGATOR,
  ARROWDOWN,
  ARROWUP,
  EMPTY_VAL,
  FLOAT,
  OBJECT,
  EMPTY_VALUE,
  Arrester_Table_First_Step,
  Arrester_Table_Second_Step,
  CONTROL_PANEL_INPUT_CONTENT_ID
} from "@core/constants";
import { returnStringValue, sourceNodeDetails } from "@core/utilities/misc";
import useSnackBarService from "@core/utilities/useSnackBarService";
import useGenerateArresterData from "@core/utilities/arresterTableUtilities";
import { isDimensionsAllowed } from "@core/utilities/dataModelUtilities";
import { setData, setToggleTableArresterWindow, setInitArresterInputData } from "@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import {
  removeBindingValueInControlPanel,
  updatedBindingValueInControlPanel,
  showVectorGenerator
} from "@pages/workflowManagement/components/store/workspaceSlice";
import metaDataService from "@core/utilities/metaDataService";
import { extractAliasName } from "@core/utilities/metaDataUtilities";
import useCanvasLocked from "@customHooks/useCanvasLocked";
import useSelectorRef from "@core/utilities/useSelectorRef";

const useParameterInputDisplay = (props) => {
  const { groupKey, parameterKey, parameterDetails, initInputKeys } = props;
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
  const isArresterTask = useSelector((state) => !!state.workspaceStore.canvas.selectedNode.additional_configuration?.arresterConfiguration); 
  
  // these are NOT your normal selectors!! It's a custom hook that keeps the latest value in a ref and prevents re-render of the component when value in store changes
  // the reason we can do this for these variables is because they are only being used in callback functions, and do not directly impact anything that's being rendered in UI
  const general_inputsRef = useSelectorRef((state) => state.workspaceStore.canvas.selectedNode.Input.Input_jsonb["general_inputs"]);
  const sipl_and_lipl_inputsRef = useSelectorRef((state) => state.workspaceStore.canvas.selectedNode.Input.Input_jsonb["sipl_and_lipl_inputs"]);
  const inputParamDetailsRef = useSelectorRef((state) => state.workspaceStore.canvas.selectedNode.Input.Input_jsonb);
  const initParamObjectRef = useSelectorRef((state) => state.workspaceStore.canvas.selectedNode.Input.initInputValues);

  const label = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails?.data?.label);
  const taskType = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails?.data?.taskType);
  const currentStatus = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails?.data?.current_status);
  
  const inputMetaDataDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata);
  const additional_configuration = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration);
  const panelNavigationData = useSelector((state) => state.workspaceStore.canvas.selectedNode.panelNavigationData);

  const { resolve, setupNodeBindingData } = metaDataService(inputMetaDataDetails);

  const { isCanvasLocked }= useCanvasLocked();

  const dispatch = useDispatch();
  const { t } = useTranslation();
  const isAggregatorPanel = taskType === AGGREGATOR[0];
  const {loading, generateArresterData} = useGenerateArresterData();
  const { displayErrorSnackBar } = useSnackBarService();
  let isVectorValidationRequired = isDimensionsAllowed(additional_configuration);
  useEffect(() => {
    const resolvedValue = resolve(initInputKeys?.value,{addNullIfNoValue:true})
    setParameterInputVal(
      typeof initInputKeys === OBJECT
        ? returnStringValue(resolvedValue)
        : EMPTY_VALUE
    );
  }, [initInputKeys ,inputMetaDataDetails]);

  const hasBinding = (item) => {
    return (
      item?.isFormulaGenerated ||
      item?.isBinding ||
      item?.isVectorGenerated
    );
  };

  const boundDataCallBack = (
    sourceParameterPath,
    sourceParamValue,
    sourceParamUnitValue,
    sourceNodeId,
    sourceParamterOrigin,
    setButtonLoader,
    sourceParameterName
  ) => {
    if (!isVectorValidationRequired) {
      isVectorValidationRequired = parameterDetails?.value?.InputParameterDimensionType === '1D' ||  parameterDetails?.value?.InputParameterDimensionType === '2D'
    }
    if (isNaN(sourceParamValue) && (sourceParamValue !== EMPTY_VAL || sourceParamValue?.includes(",") || sourceParamValue?.includes(";")) && !isVectorValidationRequired && parameterDetails?.value?.value_type === FLOAT) {
      displayErrorSnackBar(t("SnackBar.BindingDataTypeErrorMsg"));
      setButtonLoader(false);
      return;
    }
    // function call to create or set up the data which is required for node binding
    const nodeData = {
      sourceParamValue,
      sourceParamUnitValue,
      sourceNodeId,
      sourceParamterOrigin,
      sourceParameterPath,
      sourceParameterName,
      inputMetaDataDetails,
      bindingItemValue: bindingItemData?.value?.value,
      targetParameterDetails: parameterDetails
    };
    const { metaDataKey, aliasesData } = setupNodeBindingData(nodeData)
    setTimeout(() => { // not sure why this setTimeout being use here
      setButtonLoader(false);
        dispatch(
          updatedBindingValueInControlPanel({
            groupKey: groupKey,
            parameterKey: parameterKey,
            valueKey: "value",
            updateKey: "value",
            metaDataKey: metaDataKey,
            aliasesData: aliasesData,
          })
        );
        setOpenDataBindingDialog(false);
        setUnitValue([]);
    }, 10);
  };

  const handleDataBinding = () => {
    setOpenDataBindingDialog(true);
  };

  const handleBinidngBtnClick = (parameter) => {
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
  };

  const handleBindingRightClick = (event, item,paramDetails) => {
    event.preventDefault();
    const selectedUnitVal = item?.guiunit;
    let result = sourceNodeDetails(item, workSpaceNodes, inputMetaDataDetails);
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

  const onDeleteBindingHandler = () => {
    dispatch(
      removeBindingValueInControlPanel({
        groupKey: groupKey,
        parameterKey: parameterKey,
        valueKey: "value",
        updateKey: "value",
        valueToBeDeleted:   extractAliasName(bindingItemData?.value?.value),
      })
    );
    setUnitValue([]);
  };

  //control panel navigation
  const keyDownHandler = (event, parameterKey) => {
    const isBoundedTextBox = (paramKey) =>{
      return  initParamObjectRef.current[paramKey].isBinding || initParamObjectRef.current[paramKey].isVectorGenerated  || initParamObjectRef.current[paramKey].isFormulaGenerated 
    }
    const getNextElement = (currentPosition) => {
      let nextSequenceNo = 1;
      if (event.key === ARROWDOWN)
        nextSequenceNo = currentPosition.sequenceNo + 1
      if (event.key === ARROWUP)
        nextSequenceNo = currentPosition.sequenceNo - 1

      const nextPosition = panelNavigationData.find((parameter) => parameter.sequenceNo === nextSequenceNo);
      if (!nextPosition) { return; }

      const elementId = nextPosition ? nextPosition.textKey + '-input1-input' : '';
      const element = document.getElementById(elementId);

      if (element?.readOnly || element?.disabled || isBoundedTextBox(nextPosition.textKey)) {
        return getNextElement(nextPosition)
      }

      // if we found the element, focus on that element
      if (element !== null) {
        return element.focus();
      }

      // if element was not found, it could be that that particular parameter has not been rendered due to conditoinal on-screen rendering
      // in this case, we would first need to scroll to the placeholder div that's rendered instead of that parmeter component
      const allPlaceholderDivs = document.getElementById(CONTROL_PANEL_INPUT_CONTENT_ID).querySelectorAll('[data-identifiers]');
      const placeholderDiv = Array.from(allPlaceholderDivs).filter(div => div.dataset.identifiers?.split(',').includes(nextPosition.textKey))[0];
      if (!placeholderDiv) { return; } // if we can't find such a placeholder, just return now
      // else we focus on the div that is the placeholder for this input
      placeholderDiv.focus();
      // then give it time to render the parameters, and then continue to recursion to find the next element to focus on.
      setTimeout(() => {
        return getNextElement(currentPosition);
      }, 100);
    }
    const currentPosition = panelNavigationData.find((parameter)=> parameter.textKey === parameterKey );
    getNextElement(currentPosition);
  };

  const handleArresterTableDialogPopup = () => {
    setOpenArrester(false);
  };

  const handleArresterBtnClick = (page) => {
    dispatch(setInitArresterInputData(JSON.parse(JSON.stringify(initParamObjectRef.current))));
    if (page === Arrester_Table_First_Step) {
      dispatch(setToggleTableArresterWindow(false));
    } else if (page === Arrester_Table_Second_Step) {
      if (
        initParamObjectRef.current?.Uc?.value !== EMPTY_VALUE &&
        (!initParamObjectRef.current?.Uc?.isBinding || 
        (initParamObjectRef.current?.Uc?.isBinding &&
          (resolve(initParamObjectRef.current?.Uc?.value) !== null) 
          && (resolve(initParamObjectRef.current?.Uc?.value) !== EMPTY_VALUE)))
      ) {
        generateArresterData(
          general_inputsRef.current,
          inputMetaDataDetails,
          sipl_and_lipl_inputsRef.current
        );
        dispatch(setToggleTableArresterWindow(true));
      }
    }
    dispatch(setData({ input: inputParamDetailsRef.current, inputMetadata: inputMetaDataDetails?.aliases }));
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
    onDeleteBindingHandler,
    showTextModel,
    setShowTextModel,
    workSpaceNodes,
    sourceNodeName,
    setSourceNodeName,
    keyDownHandler,
    handleArresterBtnClick,
    openArrester,
    handleArresterTableDialogPopup,
    loading,
    inputMetaDataDetails,
    initInputKeys,
    isCanvasLocked,
    label,
    currentStatus,
    isArresterTask
  };
};
export default useParameterInputDisplay;
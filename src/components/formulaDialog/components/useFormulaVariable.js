import {
  CIRCULAR_CONNECTION,
  EMPTY_VAL,
  ALIAS_END,
  ALIAS_START,
  VALUE,
  EMPTY_VALUE,
  NAME_SCHEMA,
  BEFORE_UNLOAD
} from "@core/constants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import {
  addDetailsToMetaData,
  isSourceNodeAvailable,
} from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { convertBindingValueToString } from "@core/utilities/misc";
import { setAggregatorPanelDirty, setSelectedNodeDetails } from "@pages/workflowManagement/components/store/workspaceSlice";
import { useSearchParams } from "react-router-dom";
import { getAliasesDataWithAlias } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { useTranslation } from "react-i18next";

const useFormulaVariable = (props) => {
  const { displayErrorSnackBar } = useSnackBarService();
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const [searchParams, setSearchParams] = useSearchParams(); // NOSONAR

  const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
  const [sourceNodeName, setSourceNodeName] = useState(EMPTY_VALUE);
  const [unitValue, setUnitValue] = useState([]);
  const [bindingItemData, setBindingItemData] = useState(null);
  const [isFormulaBinding, setIsFormulaBinding] = useState(false);

  const [anchorEl, setAnchorEl] = useState(null);

  const [displayEdit, setDisplayEdit] = useState(true);
  const [openNavigationConfirmation, setOpenNavigationConfirmation] =
    useState(false);

  const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const selectedTaskNodeDetails = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.nodeDetails
  );
  const workSpaceNodes = useSelector(
    (state) => state.workspaceStore.canvas.workSpace.Nodes
  );
  const availableNodesForBinding = workSpaceNodes?.filter(
    (e) => e?.id !== selectedTaskNodeDetails?.id
  );
  const workSpaceId = useSelector(
    (state) => state.workspaceStore.canvas.workSpace.workspaceId
  );
  const isAggregatorDirty = useSelector(
    (state) => state.gatorStore?.IsAggreInputDirty
  );
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);

  useEffect(() => {
    if (props.isFormulaWindowDirty) {
        window.addEventListener(BEFORE_UNLOAD, handleLeavePage);
    }
    return () => {
        window.removeEventListener(BEFORE_UNLOAD, handleLeavePage);
    };
}, [props.isFormulaWindowDirty]);

  // function to check for dirty and display popup when user tries to refresh page
  const handleLeavePage = (e) => {
  let confirmationMessage = t("WorkspaceDirtyWarningMsg");
  e.returnValue = confirmationMessage;
  return confirmationMessage;
  };

  const bindingPopupVisibility = (value) => {
    setOpenDataBindingDialog(value);
  };

  const updateValue = (value, ind, key, binding) => {
    const updatedList = props.variablesList.map((variable, index) => {
      if (index === ind) {
        if (binding !== undefined) {
          return { ...variable, [key]: value, isBinding: binding };
        } else return { ...variable, [key]: value };
      }
      return variable;
    });
    props.setVariablesList([...updatedList]);
    props.resetIconDisplay();
    props.resetParameterValues();
  };

  const updateAliasesList = (aliasesData, deleteKey = false) => {
    if (!deleteKey) {
      props.setAliasesList({
        ...props.aliasesList,
        [aliasesData.newKey]: aliasesData.aliasesData,
      });
    } else {
      const aliasesObject = props.aliasesList;
      const aliasesKey = props.variableDetails?.value
        ?.toString()
        ?.replace(ALIAS_START, EMPTY_VALUE)
        ?.replace(ALIAS_END, EMPTY_VALUE);
      delete aliasesObject?.[aliasesKey];
      props.setAliasesList({ ...aliasesObject });
    }
  };

  const bindedObject = (value) => {
    const updatedKey = value
      ?.toString()
      ?.replace(ALIAS_START, EMPTY_VALUE)
      ?.replace(ALIAS_END, EMPTY_VALUE);
    return props.aliasesList[updatedKey];
  };

  const bindedValue = (value) => {
    return bindedObject(value)?.sourceValue === EMPTY_VAL ||
      bindedObject(value)?.sourceValue === EMPTY_VALUE
      ? EMPTY_VAL
      : bindedObject(value)?.sourceValue;
  };

  const sourceNodePathName = (id) => {
    const result = workSpaceNodes?.find((data) => {
      return data?.id == id;
    });
    return result;
  };
  const removeVariableCLickHandler = async () => {
    if (props.variableDetails?.isBinding) {
      let deleteNodeID = await getDeleteNodeID(props.variableDetails.value, props.aliasesList);
      updateAliasesList({}, true);
      if(!(Object.values(props.aliasesList).some((val)=> val.sourceNodeId === deleteNodeID)))
        getCanvasDetails?.deleteEdgesFunction?.(deleteNodeID);
    }
    const updatedList = props.variablesList.filter(
      (variable, ind) => props.index !== ind
    );
    props.setVariablesList([...updatedList]);
    props.resetIconDisplay();
    props.resetParameterValues();
  };

  const getDeleteNodeID = async (value, aliasesList) => {
    let aliasData = await getAliasesDataWithAlias(value, aliasesList);
    return aliasData?.sourceNodeId;
  };
  const updateVariableName = (event) => {
    updateValue(event.target.value, props.index, NAME_SCHEMA);
  };

  const updateVariableValue = (event) => {
    if (!isNaN(event.target.value)){
      updateValue(event.target.value, props.index, VALUE);
    }
  };

  const boundDataCallBack = (
    path,
    sourceParamValue,
    sourceParamUnitValue,
    sourceNodeId,
    origin,
    name,
    setButtonLoader
  ) => {
    if (isNaN(sourceParamValue) && (sourceParamValue !== EMPTY_VAL || sourceParamValue?.includes(",") || sourceParamValue?.includes(";"))) {
      displayErrorSnackBar(t("BindingDataTypeErrorMsg"));
      setButtonLoader(false);
      return;
    }
    setTimeout(() => {
      const checkCircular = sessionStorage.getItem(CIRCULAR_CONNECTION);
      if (checkCircular === "false" || checkCircular === null) {
       
        const newAliasesData = addDetailsToMetaData(
          props.aliasesList,
          path,
          sourceNodeId,
          sourceParamValue,
          sourceParamUnitValue,
          EMPTY_VALUE,
          EMPTY_VALUE,
          origin,
          name
        );
        updateAliasesList(newAliasesData, false);
        updateValue(
          `${ALIAS_START}${newAliasesData.newKey}${ALIAS_END}`,
          props.index,
          VALUE,
          true
        );
        setUnitValue([]);
        setSourceNodeName(EMPTY_VALUE);
        setBindingItemData(null);
        bindingPopupVisibility(false);
        setButtonLoader(false);
      }
    }, 10);
  };

  const handleBindingRightClick = (evt) => {
    evt.preventDefault();
    const aliaseData = bindedObject(props.variableDetails?.value);
    let isSourceNodeUndefined = isSourceNodeAvailable(
      aliaseData?.sourceNodeId,
      workSpaceNodes
    );
    if (isSourceNodeUndefined) {
      setDisplayEdit(false);
    }
    setAnchorEl(evt.target.parentElement);
    const result = workSpaceNodes.find((data) => {
      return data?.id == aliaseData?.sourceNodeId;
    });
    const parameterValues = {
      value: {
        value: props.variableDetails?.value,
        isBinding: true,
        unit_conversion: {
          operand: 1,
        },
      },
    };
    setBindingItemData({ ...parameterValues });
    setSourceNodeName(result?.data?.label);
    setUnitValue([]);
    setIsFormulaBinding(true);
  };

  const onEditBindingHandler = () => {
    bindingPopupVisibility(true);
  };

  const onDeleteBindingHandler = () => {
    let deleteNodeID = getAliasesDataWithAlias(props.variableDetails.value,props.aliasesList)?.sourceNodeId
    updateAliasesList({}, true);
    updateValue(null, props.index, VALUE, false);
    getCanvasDetails?.deleteEdgesFunction?.(deleteNodeID);
  };

  const bindedPathValue = (value) => {
    const requiredObject = bindedObject(value);
    const result = sourceNodePathName(requiredObject?.sourceNodeId);
    const requiredValue = convertBindingValueToString(
      requiredObject?.sourceValue
    );
    return `${result?.data?.label}.${requiredObject?.name ? requiredObject?.name : requiredObject?.path}(${requiredValue} ${requiredObject?.sourceUnit})`;
  };

  const closingFormulaPopup = () => {
    const aliaseData = bindedObject(props.variableDetails?.value);
    const result = workSpaceNodes.find((data) => {
      return data?.id == aliaseData?.sourceNodeId;
    });
    setSearchParams({ expand: result?.data?.label.toLowerCase() });
    dispatch(setAggregatorPanelDirty(false));
    setOpenNavigationConfirmation(false);
    props.removeTemporaryEdges();
  };
  const getSlectedNode = (sourceNodeId) => {
    const selectedNodeData = workSpaceNodes?.find((data) => {
      return data?.id == sourceNodeId;
    });
    return selectedNodeData;
  }
  const handleBindNavigation = () => {
    const aliaseData = bindedObject(props.variableDetails?.value);
    let isSourceNodeUndefined = isSourceNodeAvailable(
      aliaseData?.sourceNodeId,
      workSpaceNodes
    );
    const selectedNodeData = getSlectedNode(aliaseData?.sourceNodeId);
    if (isAggregatorDirty || props.isFormulaWindowDirty) {
      dispatch(setSelectedNodeDetails(selectedNodeData));
      setOpenNavigationConfirmation(true);
    } else if (isSourceNodeUndefined) {
      displayErrorSnackBar(t("SourceIsMissingErrorMsg"));
    } else {
      dispatch(setSelectedNodeDetails(selectedNodeData));
      closingFormulaPopup();
    }
  };

  return {
    openDataBindingDialog,
    setOpenDataBindingDialog,
    unitValue,
    setUnitValue,
    bindingItemData,
    setBindingItemData,
    sourceNodeName,
    setSourceNodeName,
    bindingPopupVisibility,
    selectedTaskNodeDetails,
    availableNodesForBinding,
    workSpaceId,
    boundDataCallBack,
    removeVariableCLickHandler,
    updateVariableName,
    updateVariableValue,
    handleBindingRightClick,
    anchorEl,
    setAnchorEl,
    onEditBindingHandler,
    onDeleteBindingHandler,
    bindedValue,
    bindedPathValue,
    displayEdit,
    handleBindNavigation,
    openNavigationConfirmation,
    setOpenNavigationConfirmation,
    isFormulaBinding,
    setIsFormulaBinding,
    closingFormulaPopup,
    isPublished
  };
};

export default useFormulaVariable;

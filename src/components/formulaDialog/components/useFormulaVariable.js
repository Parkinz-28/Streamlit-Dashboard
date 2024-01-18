import {
  CIRCULAR_CONNECTION,
  EMPTY_VAL,
  ALIAS_END,
  ALIAS_START,
  ARCHIVED,
  INTEGRATOR
} from "@core/constants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import {
  addDetailsToMetaData,
  isSourceNodeAvailable,
} from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { convertBindingValueToString } from "@core/utilities/misc";
import { setAggregatorPanelDirty } from "@pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import { useSearchParams } from "react-router-dom";

const useFormulaVariable = (props) => {
  const { displayErrorSnackBar } = useSnackBarService();
  const dispatch = useDispatch();

  const [searchParams, setSearchParams] = useSearchParams(); // NOSONAR

  const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
  const [sourceNodeName, setSourceNodeName] = useState("");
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
      const aliasesKey = props.variableDetails?.variableValue
        ?.toString()
        ?.replace(ALIAS_START, "")
        ?.replace(ALIAS_END, "");
      delete aliasesObject?.[aliasesKey];
      props.setAliasesList({ ...aliasesObject });
    }
  };

  const bindedObject = (value) => {
    const updatedKey = value
      ?.toString()
      ?.replace(ALIAS_START, "")
      ?.replace(ALIAS_END, "");
    return props.aliasesList[updatedKey];
  };

  const bindedValue = (value) => {
    return bindedObject(value)?.sourceValue === "null" ||
      bindedObject(value)?.sourceValue === ""
      ? "null"
      : bindedObject(value)?.sourceValue;
  };

  const sourceNodePathName = (id) => {
    const result = workSpaceNodes?.find((data) => {
      return data?.id == id;
    });
    return result;
  };

  const removeVariableCLickHandler = () => {
    const requiredObject = bindedObject(props.variableDetails?.variableValue);
    if (props.variableDetails?.isBinding) {
      updateAliasesList({}, true);
    }
    const updatedList = props.variablesList.filter(
      (variable, ind) => props.index !== ind
    );
    props.setVariablesList([...updatedList]);
    getCanvasDetails?.deleteEdgesFunction?.(requiredObject?.sourceNodeId);
    props.resetIconDisplay();
    props.resetParameterValues();
  };

  const updateVariableName = (event) => {
    updateValue(event.target.value, props.index, "variableName");
  };

  const updateVariableValue = (event) => {
    updateValue(event.target.value, props.index, "variableValue");
  };

  const boundDataCallBack = (
    data,
    path,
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
    setTimeout(() => {
      const checkCircular = sessionStorage.getItem(CIRCULAR_CONNECTION);
      if (!checkCircular) {
        let pathWithOutNodeLabel = "";
        if (origin !== INTEGRATOR[0]) {
          if (taskName !== "" && taskName !== undefined) {
            let taskIndex = path.indexOf(taskName);
            pathWithOutNodeLabel = path.slice(taskIndex + taskName.length);
            let index = pathWithOutNodeLabel.indexOf(".");
            pathWithOutNodeLabel =
              pathWithOutNodeLabel.slice(0, index) +
              pathWithOutNodeLabel.slice(index + 1); // Removes the character at the found index
          }
        } else {
          pathWithOutNodeLabel = path;
        }
        const newAliasesData = addDetailsToMetaData(
          props.aliasesList,
          pathWithOutNodeLabel,
          sourceNodeId,
          sourceParamValue,
          sourceParamUnitValue,
          "",
          "",
          origin
        );
        updateAliasesList(newAliasesData, false);
        updateValue(
          `${ALIAS_START}${newAliasesData.newKey}${ALIAS_END}`,
          props.index,
          "variableValue",
          true
        );
        setUnitValue([]);
        setSourceNodeName("");
        setBindingItemData(null);
        bindingPopupVisibility(false);
      }
    }, 10);
  };

  const handleBindingRightClick = (evt) => {
    evt.preventDefault();
    const aliaseData = bindedObject(props.variableDetails?.variableValue);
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
        value: props.variableDetails?.variableValue,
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
    const requiredObject = bindedObject(props.variableDetails?.variableValue);
    updateAliasesList({}, true);
    updateValue(null, props.index, "variableValue", false);
    getCanvasDetails?.deleteEdgesFunction?.(requiredObject?.sourceNodeId);
  };

  const bindedPathValue = (value) => {
    const requiredObject = bindedObject(value);
    const result = sourceNodePathName(requiredObject?.sourceNodeId);
    const requiredValue = convertBindingValueToString(
      requiredObject?.sourceValue
    );
    return `${result?.data?.label}.${requiredObject?.path}(${requiredValue} ${requiredObject?.sourceUnit})`;
  };

  const closingFormulaPopup = () => {
    const aliaseData = bindedObject(props.variableDetails?.variableValue);
    const result = workSpaceNodes.find((data) => {
      return data?.id == aliaseData?.sourceNodeId;
    });
    setSearchParams({ expand: result?.data?.label.toLowerCase() });
    dispatch(setAggregatorPanelDirty(false));
    setOpenNavigationConfirmation(false);
    props.removeTemporaryEdges();
  };

  const handleBindNavigation = () => {
    const aliaseData = bindedObject(props.variableDetails?.variableValue);
    let isSourceNodeUndefined = isSourceNodeAvailable(
      aliaseData?.sourceNodeId,
      workSpaceNodes
    );
    if (isAggregatorDirty || props.isFormulaWindowDirty) {
      setOpenNavigationConfirmation(true);
    } else if (isSourceNodeUndefined) {
      displayErrorSnackBar(t("SourceIsMissingErrorMsg"));
    } else {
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

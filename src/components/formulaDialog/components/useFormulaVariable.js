import { validateVariableName } from "@core/utilities/formulaDialogUtilitis";
import { CIRCULAR_CONNECTION, EMPTY_VAL, ALIAS_END, ALIAS_START } from "@core/constants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { addDetailsToMetaData } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { useState } from "react";
import { useSelector } from "react-redux";

const useFormulaVariable = (props) => {
  const { displayErrorSnackBar } = useSnackBarService();

  const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
  const [sourceNodeName, setSourceNodeName] = useState("");
  const [unitValue, setUnitValue] = useState([]);
  const [bindingItemData, setBindingItemData] = useState(null);

  const [anchorEl, setAnchorEl] = useState(null);

  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
  const availableNodesForBinding = workSpaceNodes?.filter((e) => e?.id !== selectedTaskNodeDetails?.id);
  const workSpaceId = useSelector((state) => state.workspaceStore.canvas.workSpace.workspaceId);

  const bindingPopupVisibility = (value) => {
    setOpenDataBindingDialog(value);
  }

  const updateValue = (value, ind, key, binding = false) => {
    const updatedList = props.variablesList.map((variable, index) => {
      if(index === ind){
        return { ...variable, [key] : value, isBinding: binding}
      }
      return variable
    });
    props.setVariablesList([...updatedList]);
    props.resetIconDisplay();
    props.resetParameterValues();
  }

  const removeVariableCLickHandler = () => {
    const updatedList = props.variablesList.filter((variable, ind) => props.index !== ind);
    props.setVariablesList([...updatedList]);
    props.resetIconDisplay();
    props.resetParameterValues();
  }

  const updateVariableName = (event) => {
    updateValue(event.target.value, props.index, "variableName");
  }

  const updateVariableValue = (event) => {
    updateValue(event.target.value, props.index, "variableValue");
  }

  const validateAllVariables = () => {
    let errors = [];
    props.variablesList.forEach((variable, index) => {
      const errorMessage = validateVariableName(variable?.variableName ?? "", index, props.variablesList, [], []);
      errors.push(errorMessage === "" ? null : errorMessage)
    })
    const updatedList = props.variablesList.map((variable, index) => {
        return { ...variable, error : errors[index]}
    });
    props.setVariablesList([...updatedList]);
  }
  
  const boundDataCallBack = (data, path, sourceParamValue, sourceParamUnitValue, sourceNodeId, taskName, origin) => {
    if (isNaN(sourceParamValue) && sourceParamValue !== EMPTY_VAL) {
      displayErrorSnackBar(t("BindingDataTypeErrorMsg"));
      return;
    }
    setTimeout(() => {
      const checkCircular = sessionStorage.getItem(CIRCULAR_CONNECTION)
      if (!checkCircular) {
        let pathWithOutNodeLabel = "";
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
        const newAliasesData = addDetailsToMetaData(
          props.aliasesList,
          pathWithOutNodeLabel,
          sourceNodeId,
          sourceParamValue,
          sourceParamUnitValue,
          "",
          "",
          origin
        )
        console.log(newAliasesData);
        updateValue(`${ALIAS_START}${newAliasesData.newKey}${ALIAS_END}`, props.index, "variableValue", true);
        bindingPopupVisibility(false);
        // const index = formulaVariables.findIndex((e) => e.order === selectedOrder);
        // dispatch(updateVariableValue({ Value: `${ALIAS_START}${newAliasesData.newKey}${ALIAS_END}`, index, bindingKey: true }));
        // dispatch(updateFormulaMetaData({ key: newAliasesData.newKey, value: newAliasesData.aliasesData }))
        // setUnitValue([]);
        // setIsFormulaBinding(false);
        // setOpenDataBindingPopup(false);
        // props.setIsDirty(true);
        // setSourceNodeName('');
      }
    }, 10);
  };
  
  console.log(props.aliasesList);
  const handleBindingRightClick = (evt) => {
    evt.preventDefault();
    console.log(evt)
    // let sourceNodeId = resolveAliases(obj.value, inputMetaDataDetails, SOURCENODEID);
    // let isSourceNodeUndefined = isSourceNodeAvailable(sourceNodeId, workSpaceNodes);
    // if(isSourceNodeUndefined){
    //   setDisplayEdit(true);
    // }
    setAnchorEl(evt.target.parentElement);
    // const aliaseData = getAliasesDataWithAlias(obj.value, aliasesData);
    // const result = workSpaceNodes.find((data) => {
    //   return data?.id == aliaseData?.sourceNodeId;
    // });
    // const parameterValues = {
    //   value: {
    //     value: obj.value,
    //     isBinding: true,
    //     unit_conversion: {
    //       operand: 1
    //     }
    //   },
    // };
    // const pathvalues =aliaseData.path.split(".");
    // const bindingParameter=pathvalues[pathvalues.length -1];
    // setSelectedOrder(obj?.order);
    // setEditOrDeleteIndex(index);
    // setSelectedParameterName(bindingParameter);
    setBindingItemData({ ...parameterValues });
    setSourceNodeName(result?.data?.label);
    setUnitValue([]);
  };

  const onEditBindingHandler = () => {
    bindingPopupVisibility(false);
  }

  const onDeleteBindingHandler = () => {
    updateValue(null, props.index, "variableValue");
  }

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
    validateAllVariables,
    handleBindingRightClick,
    anchorEl,
    setAnchorEl,
    onEditBindingHandler,
    onDeleteBindingHandler
  };
};

export default useFormulaVariable;

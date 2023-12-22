import { validateVariableName } from "@core/utilities/formulaDialogUtilitis";
import { useState } from "react";
import { useSelector } from "react-redux";

const useFormulaVariable = (props) => {
  const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
  const [sourceNodeName, setSourceNodeName] = useState("");
  const [unitValue, setUnitValue] = useState([]);
  const [bindingItemData, setBindingItemData] = useState(null);

  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
  const availableNodesForBinding = workSpaceNodes?.filter((e) => e?.id !== selectedTaskNodeDetails?.id);
  const workSpaceId = useSelector((state) => state.workspaceStore.canvas.workSpace.workspaceId);

  const bindingButtonClickHandler = () => {
    setOpenDataBindingDialog(true);
  }

  const updateValue = (value, ind, key) => {
    const updatedList = props.variablesList.map((variable, index) => {
      if(index === ind){
        return { ...variable, [key] : value}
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
  
  const boundDataCallBack = () => {
    console.log("Testing");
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
    bindingButtonClickHandler,
    selectedTaskNodeDetails,
    availableNodesForBinding,
    workSpaceId,
    boundDataCallBack,
    removeVariableCLickHandler,
    updateVariableName,
    updateVariableValue,
    validateAllVariables
  };
};

export default useFormulaVariable;

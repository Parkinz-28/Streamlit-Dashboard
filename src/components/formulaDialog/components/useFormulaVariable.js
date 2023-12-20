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
    setOpenDataBindingDialog(true)
  }

  const boundDataCallBack = () => {
    console.log("Testing");
  }

  const removeVariableCLickHandler = () => {
    const updatedList = props.variablesList.filter((variable, ind) => props.index !== ind);
    props.setVariablesList([...updatedList]);
  }

  const updateVariableName = (event) => {
    const updatedList = props.variablesList.map((variable, index) => {
      if(index === props.index){
        return { ...variable, variableName : event.target.value}
      }
      return variable
    });
    props.setVariablesList([...updatedList]);
  }

  const updateVariableValue = (event) => {
    const updatedList = props.variablesList.map((variable, index) => {
      if(index === props.index){
        return { ...variable, variableValue : event.target.value}
      }
      return variable
    });
    props.setVariablesList([...updatedList]);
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
    updateVariableValue
  };
};

export default useFormulaVariable;

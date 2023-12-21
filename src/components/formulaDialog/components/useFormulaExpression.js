import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

const useFormulaExpression = (props) => {

  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
  const availableNodesForBinding = workSpaceNodes?.filter((e) => e?.id !== selectedTaskNodeDetails?.id);
  const workSpaceId = useSelector((state) => state.workspaceStore.canvas.workSpace.workspaceId);
  const inputMetaDataDetails = useSelector((state) => state.gatorStore?.InputMetadata);
  const gatorData = useSelector((state) => state.gatorStore?.gatorRenderData);

  const updateValue = (value, ind, key) => {
    const updatedList = props.expressionList.map((expression, index) => {
      if(index === ind){
        return { ...expression, [key] : value, expressionValue: null }
      }
      return { ...expression, expressionValue: null }
    });
    props.setExpressionList([...updatedList]);
    props.resetIconDisplay();
  }

  const updateDropDownValue = (event) => {
    updateValue(event.label, props.index, "expressionName");
  }

  const removeExpressionClickHandler = () => {
    const updatedList = props.expressionList.filter((expression, ind) => props.index !== ind);
    props.setExpressionList([...updatedList]);
    props.resetIconDisplay();
  }

  const updateParameterFormula = (event) => {
    updateValue(event.target.value, props.index, "expressionFormula");
  }

  return {
    inputMetaDataDetails,
    gatorData,
    updateDropDownValue,
    removeExpressionClickHandler,
    updateParameterFormula
  };
};

export default useFormulaExpression;

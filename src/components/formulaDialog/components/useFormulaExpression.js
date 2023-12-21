import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

const useFormulaExpression = (props) => {

  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
  const availableNodesForBinding = workSpaceNodes?.filter((e) => e?.id !== selectedTaskNodeDetails?.id);
  const workSpaceId = useSelector((state) => state.workspaceStore.canvas.workSpace.workspaceId);
  const inputMetaDataDetails = useSelector((state) => state.gatorStore?.InputMetadata);
  const gatorData = useSelector((state) => state.gatorStore?.gatorRenderData);
  const [dropDownOptions, setDropDownOptions] = useState([]);

  useEffect(() => {
    let dropDownValues = [];
    gatorData?.columns?.forEach((columns) => {
      gatorData?.parameters?.forEach((parameters) => {
        dropDownValues.push({
          label: `${columns?.sourceDisplayName}.${parameters?.sourceDisplayName}`,
          selected: false,
          searchValue: `${columns?.sourceDisplayName}.${parameters?.sourceDisplayName}`
        });
      });
    });
    setDropDownOptions([...dropDownValues]);
  }, [gatorData]);

  const updateDropDownValue = (evt) => {
    console.log(evt)
  }

  const removeExpressionClickHandler = () => {
    const updatedList = props.expressionList.filter((expression, ind) => props.index !== ind);
    props.setExpressionList([...updatedList]);
  }

  const updateParameterFormula = (event) => {
    const updatedList = props.expressionList.map((expression, index) => {
      if(index === props.index){
        return { ...expression, expressionFormula : event.target.value}
      }
      return expression
    });
    props.setExpressionList([...updatedList]);
  }

  return {
    inputMetaDataDetails,
    gatorData,
    dropDownOptions,
    updateDropDownValue,
    removeExpressionClickHandler,
    updateParameterFormula
  };
};

export default useFormulaExpression;

import { getFilteredParameters } from "@core/utilities/misc";
import { STRING } from "@core/constants";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

const useFormulaExpression = (props) => {

  const [filteredDropDownOptions, setFilteredDropDownOptions] = useState(props.dropDownOptions);
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
  const availableNodesForBinding = workSpaceNodes?.filter((e) => e?.id !== selectedTaskNodeDetails?.id);
  const workSpaceId = useSelector((state) => state.workspaceStore.canvas.workSpace.workspaceId);
  const inputMetaDataDetails = useSelector((state) => state.gatorStore?.InputMetadata);
  const gatorData = useSelector((state) => state.gatorStore?.gatorRenderData);

  useEffect(() => {
    const requiredList = getFilteredParameters(props.dropDownOptions, props.expressionList);
    setFilteredDropDownOptions([...requiredList]);
    if (props.expressionList[props.expressionList.length - 1]?.expressionName === null) {
      const value = requiredList.find((expression) => expression.selected)
      const updatedList = props.expressionList.map((expression, index) => {
        if (index === props.expressionList.length - 1)
          return {
            ...expression,
            expressionName: value?.label,
            expressionUnit: value?.unit,
            expressionPath: value?.pathKey,
          };
        return { ...expression };
      });
      props.setExpressionList([...updatedList]);
    }
  }, [props.expressionList]);

  const updateValue = (value, ind, key) => {
    const updatedList = props.expressionList.map((expression, index) => {
      if (index === ind) {
        if (typeof value === "object") {
          return {
            ...expression,
            [key]: value?.label,
            expressionValue: null,
            expressionUnit: value?.unit,
            expressionPath: value?.pathKey,
          };
        } else return { ...expression, [key]: value, expressionValue: null };
      }
      return { ...expression, expressionValue: null };
    });
    props.setExpressionList([...updatedList]);
    props.resetIconDisplay();
  };

  const updateDropDownValue = (event) => {
    updateValue(event, props.index, "expressionName");
    const updatedList = filteredDropDownOptions.map((dropDownOption) => {
      if (dropDownOption?.label === event?.label) return { ...dropDownOption, selected: true };
      else return { ...dropDownOption, selected: false }
    });
    setFilteredDropDownOptions([...updatedList]);
  }

  const removeExpressionClickHandler = () => {
    const updatedList = props.expressionList.filter((expression, ind) => props.index !== ind);
    props.setExpressionList([...updatedList]);
    props.resetIconDisplay();
  }

  const updateParameterFormula = (event) => {
    updateValue(event.target.value, props.index, "expressionFormula");
  }

  const suggestionListForExpression = (value) => {
    if (typeof value !== STRING || value.trim() === "") return null;
    const availableVariables = props.variablesList.filter((variable) => variable?.error === null);
    const foundValues = [...availableVariables].filter((variable) => variable?.variableName?.toLowerCase().startsWith(value.toLowerCase()));
    if(foundValues.length === 0) return null;
    return foundValues.map((e, index) => ({ id: index + 1, label: e?.variableName }))
  }

  return {
    inputMetaDataDetails,
    gatorData,
    updateDropDownValue,
    removeExpressionClickHandler,
    updateParameterFormula,
    filteredDropDownOptions,
    suggestionListForExpression
  };
};

export default useFormulaExpression;

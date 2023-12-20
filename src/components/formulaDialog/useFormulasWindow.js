import { useState } from "react";

const useFormulasWindow = (props) => {

  const [variablesList, setVariablesList] = useState([]);
  const [expressionList, setExpressionList] = useState([]);
  const [isFormulaWindowDirty, setIsFormulaWindowDirty] = useState(false);
  
  const cancelClickHandler = () => {
    // if (formulaDirtyPopup) {
    //   setOpenCloseConfirmationDialog(true);
    // } else {
    //   closeFormulaDialog();
    // }
    props.updateFormulaWindowDisplay(false);
  };

  const addVariableClickHandler = () => {
    setVariablesList([...variablesList, {variableName: "", variableValue: "", isBinding: false, errors: ""}])
  }

  const addParameterClickHandler = () => {
    setExpressionList([...expressionList, {expressionName: "BP-N-1TR-wF.Converter generation", expressionFormula: "", expressionValue: "", errors: ""}])
  }

  const evaluateClickHandler = () => {
    console.log("Evaluate")
  }

  const insetValuesClickHandler = () => {
    console.log("Insert")
  }

  return {
    cancelClickHandler,
    variablesList,
    addVariableClickHandler,
    setVariablesList,
    expressionList,
    setExpressionList,
    addParameterClickHandler,
    evaluateClickHandler,
    insetValuesClickHandler
  };
};

export default useFormulasWindow;

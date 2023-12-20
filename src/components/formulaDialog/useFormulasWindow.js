import { useEffect, useState } from "react";

const useFormulasWindow = (props) => {

  const [variablesList, setVariablesList] = useState([]);
  const [expressionList, setExpressionList] = useState([]);
  const [aliasesList, setAliasesList] = useState([]);
  const [isFormulaWindowDirty, setIsFormulaWindowDirty] = useState(false);
  
  useEffect(() => {
    if(props.metaData?.aliases?.length){
      setAliasesList([...props.metaData?.aliases])
    }
    if(props.metaData?.formulas?.variables?.length){
      setVariablesList([...props.metaData?.formulas?.variables]);
    }
    if(props.metaData?.formulas?.parameters?.length){
      setVariablesList([...props.metaData?.formulas?.expressions]);
    }
  }, [])

  const closeFormulaDialog = () => {
    props.updateFormulaWindowDisplay(false);
  }

  const cancelClickHandler = () => {
    if (isFormulaWindowDirty) {
      // setOpenCloseConfirmationDialog(true);
    } else {
      closeFormulaDialog();
    }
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

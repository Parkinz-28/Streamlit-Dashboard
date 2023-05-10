import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux"
import { addBindingToMetaData, getAliasesData } from "../vectorGenerator/vectorGeneratorUtil";
import { addVariable, removeVariable, resetFormulas, updateExpressionValue, updateDeletedVariableName, updateExpressionName, updateVariable, loadInitialSIPLExpression, loadInitialLIPLExpression, loadInitialVariables, updateVariableValue, updateVariableNameError } from "./store/formulasSlice";
import { ALIAS_END, EMPTY_VAL, LIPL, SIPL, ALIAS_START } from "core/constants";
import { useTranslation } from "react-i18next";

const useFormulasDialog = (props) => {
  const dispatch = useDispatch()
  const {t} = useTranslation()
  const formulaVariables = useSelector((state) => state.formulasStore.variables);
  const formulaExpressions = useSelector((state) => state.formulasStore.expressions);
  const deletedVariable = useSelector((state) => state.formulasStore.deletedVariable)
  const [openDataBindingPopup, setOpenDataBindingPopup] = useState(false)
  const [sourceNodeName, setSourceNodeName] = useState("")
  const [unitValue, setUnitValue] = useState([])
  const [bindingItemData, setBindingItemData] = useState(null);
  const [selectedParameterName, setSelectedParameterName] = useState("");
  const [selectedOrder, setSelectedOrder] = useState("")
  const [refreshExpression, setRefreshExpression] = useState(false)
  const [refreshExpressionValue, setRefreshExpressionValue] = useState(false)

  useEffect(() => {
    dispatch(loadInitialVariables(props.inputMetaData?.formulas?.variables || []))
    dispatch(loadInitialSIPLExpression(props.inputMetaData?.formulas?.[SIPL] || {}))
    dispatch(loadInitialLIPLExpression(props.inputMetaData?.formulas?.[LIPL] || {}))
  }, [])

  useEffect(() => {
    if (refreshExpression) {
      updateExpression(LIPL);
      updateExpression(SIPL);
    }
    setRefreshExpression(false);
  }, [refreshExpression]);

  useEffect(() => {
    if (refreshExpressionValue) {
      updateExpressionOnDelete(LIPL);
      updateExpressionOnDelete(SIPL);
      dispatch(updateDeletedVariableName(""));
    }
    setRefreshExpressionValue(false);
  }, [refreshExpressionValue])

  const cancelClickHandler = () => {
    props.setShowFormulaDialog(false)
    dispatch(resetFormulas())
  };

  const submitClickHandler = () => {
    const verifyError = formulaVariables.filter((e) => (e.errors !== ""))
    if (verifyError.length > 0) {
      formulaVariables.map((e, index) => validateVariableName(e.name, index))
    }
  }

  const addVariableClickHandler = () => {
    let idNumber;
    if (formulaVariables.length > 0) {
      const lastVariable = formulaVariables.slice(-1);
      idNumber = +lastVariable[0].order + 1
    } else {
      idNumber = 1
    }
    dispatch(addVariable(idNumber))
  }

  const removeVariableClickHandler = (index) => {
    let formulaVariablesDuplicate = [...formulaVariables];
    formulaVariablesDuplicate.splice(index, 1)
    dispatch(removeVariable({ value: formulaVariablesDuplicate }));
    dispatch(updateDeletedVariableName([...formulaVariables].splice(index, 1).pop()))
    setRefreshExpressionValue(true);
  }

  const clearAllClickHandler = () => {
    dispatch(resetFormulas())
  }

  const updateVariableName = (Name, index) => {
    dispatch(updateVariable({ Name, index }))
  }

  const updateVariableVal = (Value, index) => {
    if (isNaN(Value))
      return;
    dispatch(updateVariableValue({ Value, index }))
  }

  const updateExpressionValueOnBlur = (index) => {
    let variableName = formulaVariables[index]?.name
    if (variableName.trim().length !== 0 && formulaExpressions[SIPL]?.formula.length !== 0 && formulaExpressions[SIPL]?.formula.includes(variableName)) {
      setRefreshExpression(true)
    }
    if (variableName.trim().length !== 0 && formulaExpressions[LIPL]?.formula.length !== 0 && formulaExpressions[LIPL]?.formula.includes(variableName)) {
      setRefreshExpression(true)
    }
  }

  const bindingIconClickHandler = (e) => {
    setSelectedParameterName(e?.name);
    setSelectedOrder(e?.order);
    setOpenDataBindingPopup(true);
  }

  const validateVariableName = (val, index) => {
    let errorMessage = ""
    let checkVariableNames = [...formulaVariables]
    checkVariableNames.splice(index, 1)
    let variableNames = checkVariableNames.map((e) => e.name)
    let invalidCharacterCheck = val.charAt(0) === " " || val.includes(" ") || /\d/.test(val.charAt(0));
    if (val.toString().trim().length === 0) {
      errorMessage = t("EnterVariableName")
      dispatch(updateVariableNameError({ errorMessage, index }))
    } else if (invalidCharacterCheck) {
      errorMessage = t("InvalidCharacters")
      dispatch(updateVariableNameError({ errorMessage, index }))
    } else if (!!val.match(/[.,:;!?'`@#$%^&*+=|></-]/)) {
      errorMessage = t("InvalidCharacters")
      dispatch(updateVariableNameError({ errorMessage, index }))
    } else if (val.length > 30) {
      errorMessage = t("VariableNameLengthError")
      dispatch(updateVariableNameError({ errorMessage, index }))
    } else if (variableNames.includes(val.trim())) {
      errorMessage = t("DuplicateVariablenameError")
      dispatch(updateVariableNameError({ errorMessage, index }))
    } else {
      dispatch(updateVariableNameError({ errorMessage, index }))
    }
  }

  const boundDataCallBack = (path, sourceParamValue, sourceParamUnitValue, sourceNodeId, taskName) => {
    let pathWithOutNodeLabel = "";
    if (taskName !== "" && taskName !== undefined) {
      let taskIndex = path.indexOf(taskName);
      if (taskIndex !== -1) {
        pathWithOutNodeLabel = path.slice(taskIndex + taskName.length);
      }
      let index = pathWithOutNodeLabel.indexOf(".");
      if (index !== -1) {
        pathWithOutNodeLabel = pathWithOutNodeLabel.slice(0, index) + pathWithOutNodeLabel.slice(index + 1); // Removes the character at the found index
      }
    }
    const Value = `${ALIAS_START}${addBindingToMetaData(props.inputMetaData, props.setInputMetaData, pathWithOutNodeLabel, sourceNodeId, sourceParamValue, sourceParamUnitValue)}${ALIAS_END}`;
    const index = formulaVariables.findIndex((e) => e.order === selectedOrder)
    dispatch(updateVariableValue({ Value, index }))
    setUnitValue([]);
    setOpenDataBindingPopup(false)
  };

  const resolveBoundedPath = (item) => {
    const aliaseData = getAliasesData(item, props.inputMetaData);
    const result = props.nodes.filter((e) => (e.data.id == aliaseData.sourceNodeId))
    return `${result[0]?.data?.label}.${aliaseData?.path}(${aliaseData?.sourceValue ? aliaseData?.sourceValue : EMPTY_VAL} ${aliaseData?.sourceUnit})`
  }

  const expressionSuggestion = (val) => {
    if (typeof val !== "string" || val.trim() === "") return null;
    const foundValues = formulaVariables.filter((e) => e.name.startsWith(val));
    if (foundValues.length === 0) return null;
    return foundValues.map((e) => ({ id: e.order, label: e.name }))
  }

  const expressionNameOnChangeHandler = (Name, key) => {
    dispatch(updateExpressionName({ Name, key }))
  }

  const expressionValueOnBlurHandler = (name, key) => {
    let Value = ''
    const filteredVariablesList = formulaVariables.find((e) => (e.name.trim() === name))
    if (name.trim().length === 0 || filteredVariablesList === undefined) {
      dispatch(updateExpressionValue({ Value, key }))
    }
    if (filteredVariablesList) {
      let Value = filteredVariablesList.value
      dispatch(updateExpressionValue({ Value, key }))
    }
  }

  const variableNameOnBlurHandler = (value, index) => {
    validateVariableName(value, index);
    setRefreshExpression(true);
  }

  const updateExpression = (expression) => {
    let filteredVariable = formulaVariables.find((e) => (e.name === formulaExpressions[expression]?.formula));
    if (filteredVariable) {
      let Value = filteredVariable.value
      dispatch(updateExpressionValue({ Value, key: expression }))
    } else {
      dispatch(updateExpressionValue({ Value: "", key: expression }))
    }
  }

  const updateExpressionOnDelete = (expression) => {
    let formulaCheck = formulaExpressions[expression]?.formula === deletedVariable?.name;
    if (formulaCheck) {
      dispatch(updateExpressionValue({ Value: "", key: expression }));
      dispatch(updateExpressionName({ Name: "", key: expression }))
    }
  }

  return {
    formulaVariables,
    addVariableClickHandler,
    cancelClickHandler,
    removeVariableClickHandler,
    openDataBindingPopup,
    setOpenDataBindingPopup,
    sourceNodeName,
    setSourceNodeName,
    unitValue,
    setUnitValue,
    bindingItemData,
    setBindingItemData,
    clearAllClickHandler,
    updateVariableName,
    updateVariableVal,
    bindingIconClickHandler,
    selectedParameterName,
    validateVariableName,
    submitClickHandler,
    boundDataCallBack,
    resolveBoundedPath,
    formulaExpressions,
    expressionSuggestion,
    expressionNameOnChangeHandler,
    expressionValueOnBlurHandler,
    variableNameOnBlurHandler,
    updateExpressionValueOnBlur
  }
}

export default useFormulasDialog
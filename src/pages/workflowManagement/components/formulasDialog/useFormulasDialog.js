import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux"
import { addBindingToMetaData, getAliasesData } from "../vectorGenerator/vectorGeneratorUtil";
import { addVariable, removeVariable, resetFormulas, makeFormDirty, updateExpressionValue, updateDeletedVariableName, updateExpressionName, updateVariable, loadInitialSIPLExpression, loadInitialLIPLExpression, loadInitialVariables, updateVariableValue, updateVariableNameError } from "./store/formulasSlice";
import { ALIAS_END, EMPTY_VAL, LIPL, SIPL, ALIAS_START } from "core/constants";
import { useTranslation } from "react-i18next";
import { validateVariableName } from "core/utilities/formulaDialogUtilitis";

const useFormulasDialog = (props) => {
  const dispatch = useDispatch()
  const { t } = useTranslation()
  const formulaVariables = useSelector((state) => state.formulasStore.variables);
  const formulaExpressions = useSelector((state) => state.formulasStore.expressions);
  const deletedVariable = useSelector((state) => state.formulasStore.deletedVariable);
  const formulaDirtyPopup = useSelector((state) => state.formulasStore.isFromulaFormDirty)
  const [openDataBindingPopup, setOpenDataBindingPopup] = useState(false);
  const [openConfirmationDialog, setOpenConfirmationDialog] = useState(false)
  const [sourceNodeName, setSourceNodeName] = useState("")
  const [unitValue, setUnitValue] = useState([])
  const [bindingItemData, setBindingItemData] = useState(null);
  const [selectedParameterName, setSelectedParameterName] = useState("");
  const [selectedOrder, setSelectedOrder] = useState("")
  const [refreshExpression, setRefreshExpression] = useState(false)
  const [refreshExpressionValue, setRefreshExpressionValue] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [boundedPath, setBoundedPath] = useState({});
  const [editOrDeleteIndex, setEditOrDeleteIndex] = useState(-1)

  useEffect(() => {
    dispatch(loadInitialVariables(props.inputMetaData?.formulas?.variables || []))
    dispatch(loadInitialSIPLExpression(props.inputMetaData?.formulas?.[SIPL] || {
      formula: "",
      value: ""
    }))
    dispatch(loadInitialLIPLExpression(props.inputMetaData?.formulas?.[LIPL] || {
      formula: "",
      value: ""
    }))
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
    closeFormulaDialog()
  };

  const closeFormulaDialog = () => {
    props.setShowFormulaDialog(false)
    dispatch(resetFormulas())
  }

  const submitClickHandler = () => {
    const verifyError = formulaVariables.filter((e) => (e.errors !== ""))
    if (verifyError.length > 0) {
      formulaVariables.map((e, index) => {
        let errorMessage = validateVariableName(e.name, index, formulaVariables);
        dispatch(updateVariableNameError({ errorMessage, index }))
      })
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
    dispatch(addVariable(idNumber));

  }

  const removeVariableClickHandler = (index) => {
    let formulaVariablesDuplicate = [...formulaVariables];
    formulaVariablesDuplicate.splice(index, 1)
    dispatch(removeVariable({ value: formulaVariablesDuplicate }));
    dispatch(updateDeletedVariableName([...formulaVariables].splice(index, 1).pop()))
    setRefreshExpressionValue(true);

  }

  const clearAllClickHandler = () => {
    dispatch(resetFormulas());
    dispatch(makeFormDirty());
  }

  const updateVariableName = (Name, index) => {
    dispatch(updateVariable({ Name, index }));

  }

  const updateVariableVal = (Value, index) => {
    if (isNaN(Value))
      return;
    dispatch(updateVariableValue({ Value, index, bindingKey: false }));

  }

  const updateExpressionValueOnBlur = (index) => {
    let variableName = formulaVariables[index]?.name
    if (variableName?.trim()?.length !== 0 && formulaExpressions[SIPL]?.formula.length !== 0 && formulaExpressions[SIPL]?.formula.includes(variableName)) {
      setRefreshExpression(true)
    }
    if (variableName?.trim()?.length !== 0 && formulaExpressions[LIPL]?.formula.length !== 0 && formulaExpressions[LIPL]?.formula.includes(variableName)) {
      setRefreshExpression(true)
    }
  }

  const bindingIconClickHandler = (e) => {
    setSelectedParameterName(e?.name);
    setSelectedOrder(e?.order);
    setOpenDataBindingPopup(true);
  }

  const boundDataCallBack = (data, path, sourceParamValue, sourceParamUnitValue, sourceNodeId, taskName) => {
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
    dispatch(updateVariableValue({ Value, index, bindingKey: true }));
    setUnitValue([]);
    setOpenDataBindingPopup(false);
    setRefreshExpression(true);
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
    dispatch(updateExpressionName({ Name, key }));

  }

  const expressionValueOnBlurHandler = (name, key) => {
    const filteredVariablesList = formulaVariables.find((e) => (e.name.trim() === name))
    if (filteredVariablesList === undefined) {
      dispatch(updateExpressionValue({ Value: "", key }));

    }
    if (name.trim().length !== 0 && filteredVariablesList) {
      let Value = filteredVariablesList.value
      dispatch(updateExpressionValue({ Value, key }));

    }
  }

  const variableNameOnBlurHandler = (value, index) => {
    let errorMessage = validateVariableName(value, index, formulaVariables);
    dispatch(updateVariableNameError({ errorMessage, index }))
    setRefreshExpression(true);
  }

  const updateExpression = (expression) => {
    let filteredVariable = formulaVariables.find((e) => (e.name === formulaExpressions[expression]?.formula));
    if (filteredVariable && filteredVariable.name.toString().length > 0) {
      let Value = filteredVariable.value
      dispatch(updateExpressionValue({ Value, key: expression }));

    } else {
      dispatch(updateExpressionValue({ Value: "", key: expression }));

    }
  }

  const updateExpressionOnDelete = (expression) => {
    let formulaCheck = formulaExpressions[expression]?.formula === deletedVariable?.name;
    if (formulaCheck) {
      dispatch(updateExpressionValue({ Value: "", key: expression }));
      dispatch(updateExpressionName({ Name: "", key: expression }));

    }
  }

  const onEditBindingHandler = () => {
    setOpenDataBindingPopup(true)
  }

  const onDeleteBindingHandler = () => {
    dispatch(updateVariableValue({ Value: "", index: editOrDeleteIndex, bindingKey: false }));
    setRefreshExpression(true);
    resetBindingData()
  }

  const handleBindingRightClick = (evt, obj, index) => {
    evt.preventDefault();
    setAnchorEl(evt.target.parentElement);
    const aliaseData = getAliasesData(obj.value, props.inputMetaData);
    const result = props.nodes.find((data) => {
      return data?.id == aliaseData?.sourceNodeId;
    });
    const parameterValues = {
      value: {
        value: obj.value,
        isBinding: true
      }
    }
    setSelectedOrder(obj?.order);
    setEditOrDeleteIndex(index);
    setSelectedParameterName(obj.name);
    setBindingItemData({ ...parameterValues })
    setSourceNodeName(result?.data?.label)
    setUnitValue([])
  }

  const handleBindingNavigation = (index) => {
    setEditOrDeleteIndex(index);
    if (formulaDirtyPopup) {
      setOpenConfirmationDialog(true)
    } else {
      closingBindingPopup()
    }
  }

  const closingBindingPopup = () => {
    const parameterValue = formulaVariables[editOrDeleteIndex]?.value
    const aliaseData = getAliasesData(parameterValue, props.inputMetaData);
    const result = props.nodes.find((data) => {
      return data?.id == aliaseData?.sourceNodeId;
    });
    props.setSearchParams({ expand: result?.data?.label.toLowerCase() })
    props.setShowFormulaDialog(false)
    setEditOrDeleteIndex(-1)
  }

  const resetBindingData = () => {
    setEditOrDeleteIndex(-1)
    setSelectedParameterName('')
    setBindingItemData({})
    setSourceNodeName('')
    setBoundedPath('')
    setUnitValue([])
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
    submitClickHandler,
    boundDataCallBack,
    resolveBoundedPath,
    formulaExpressions,
    expressionSuggestion,
    expressionNameOnChangeHandler,
    expressionValueOnBlurHandler,
    variableNameOnBlurHandler,
    updateExpressionValueOnBlur,
    boundedPath,
    anchorEl,
    setAnchorEl,
    onEditBindingHandler,
    onDeleteBindingHandler,
    handleBindingRightClick,
    handleBindingNavigation,
    openConfirmationDialog,
    setOpenConfirmationDialog,
    closingBindingPopup
  }
}

export default useFormulasDialog
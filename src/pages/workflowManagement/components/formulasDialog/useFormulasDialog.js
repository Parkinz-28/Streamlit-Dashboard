import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useMsal } from "@azure/msal-react";
import {
  addBindingToMetaData,
  getAliasesData,
} from "../vectorGenerator/vectorGeneratorUtil";
import {
  addVariable,
  removeVariable,
  resetFormulas,
  makeFormDirty,
  updateExpressionValue,
  updateDeletedVariableName,
  updateExpressionName,
  updateVariable,
  loadInitialSIPLExpression,
  loadInitialLIPLExpression,
  loadInitialVariables,
  updateVariableValue,
  updateVariableNameError,
  updateSnackDetails,
  updateExpressionNameError,
  resetSiplLiplValues,
  updateInitialDraftStatus
} from "./store/formulasSlice";
import {
  ALIAS_END,
  EMPTY_VAL,
  LIPL,
  SIPL,
  ALIAS_START,
  CLICK_AWAY,
  STRING,
  CUSTOM,
  PIPE,
  COMMA,
  SIPLANDLIPLINITIALSTATE,
  NULL_BINDING,
} from "core/constants";
import { useTranslation } from "react-i18next";
import {
  validateExpressionName,
  validateVariableName,
} from "core/utilities/formulaDialogUtilitis";
import { PREDEFINED_LIPL_SIPL_LIST } from "core/services/dataService/workSpace/queries";
import { useQuery } from "@apollo/client";
import { postFormulaExecutionRequest } from "core/services/executionService/queueExecutionRequest";
import { sasApiRequest } from "core/services/authService/authConfig";
import { getToken } from "core/services/authService/authService";

const useFormulasDialog = (props) => {
  const dispatch = useDispatch();
  const { instance } = useMsal();
  const { t } = useTranslation();

  const { loading: loadingPredefinedLiplSipl, data: predefinedLiplSiplData } =
    useQuery(PREDEFINED_LIPL_SIPL_LIST, {
      variables: {
        task_id: props.taskId,
      },
      fetchPolicy: "network-only",
    });

  const formulaVariables = useSelector(
    (state) => state.formulasStore.variables
  );
  const formulaExpressions = useSelector(
    (state) => state.formulasStore.expressions
  );
  const formulaDirtyPopup = useSelector(
    (state) => state.formulasStore.isFromulaFormDirty
  );
  const snackBarStatus = useSelector(
    (state) => state.formulasStore.snackStatus
  );
  const snackBarMessage = useSelector(
    (state) => state.formulasStore.snackMessage
  );
  const snackBarVariant = useSelector(
    (state) => state.formulasStore.snackVariant
  );
  const expressionDataLoader = useSelector(
    (state) => state.formulasStore.dataLoader
  );
  const validationIconDisplay = useSelector(
    (state) => state.formulasStore.displayIcon
  );
  const draftStatusOnFormulaClick = useSelector(
    (state) => state.formulasStore.initialDraftStatus
  )
  const [openDataBindingPopup, setOpenDataBindingPopup] = useState(false);
  const [openConfirmationDialog, setOpenConfirmationDialog] = useState(false);
  const [openCloseConfirmationDialog, setOpenCloseConfirmationDialog] = useState(false);
  const [sourceNodeName, setSourceNodeName] = useState("");
  const [unitValue, setUnitValue] = useState([]);
  const [bindingItemData, setBindingItemData] = useState(null);
  const [selectedParameterName, setSelectedParameterName] = useState("");
  const [selectedOrder, setSelectedOrder] = useState("");
  const [anchorEl, setAnchorEl] = useState(null);
  const [boundedPath, setBoundedPath] = useState({});
  const [editOrDeleteIndex, setEditOrDeleteIndex] = useState(-1);
  let verifySiplExpressionError = formulaExpressions[SIPL]?.errors === "";
  let verifyLiplExpressionError = formulaExpressions[LIPL]?.errors === "";
  let expressionErrorArray = [];

  useEffect(() => {
    dispatch(
      loadInitialVariables(props.inputMetaData?.formulas?.variables || [])
    );
    dispatch(
      loadInitialSIPLExpression(
        (props.inputMetaData?.formulas?.[SIPL] && props.inputMetaData?.formulas?.[SIPL]?.formula !== null) ? props.inputMetaData?.formulas?.[SIPL] : SIPLANDLIPLINITIALSTATE
      )
    );
    dispatch(
      loadInitialLIPLExpression(
        (props.inputMetaData?.formulas?.[LIPL] && props.inputMetaData?.formulas?.[LIPL]?.formula !== null) ? props.inputMetaData?.formulas?.[LIPL] : SIPLANDLIPLINITIALSTATE
      )
    );
    dispatch(updateInitialDraftStatus(props.isDirty))
    dispatch(makeFormDirty(false));
  }, []);

  useEffect(() => {
    expressionValueChanger();
  }, [expressionDataLoader]);

  const cancelClickHandler = () => {
    if (formulaDirtyPopup) {
      setOpenCloseConfirmationDialog(true);
    } else {
      closeFormulaDialog();
    }
  };

  const closeFormulaDialog = () => {
    draftStatusOnFormulaClick ? props.setIsDirty(true) : props.setIsDirty(false);
    props.setShowFormulaDialog(false);
    dispatch(resetFormulas());
  };

  const verifyAllInputs = () => {
    formulaVariables.map((e, index) => {
      let errorMessage = validateVariableName(e.name, index, formulaVariables);
      dispatch(updateVariableNameError({ errorMessage, index }));
    });
  };

  const expressionValueChanger = () => {
    dispatch(resetSiplLiplValues())
    expressionErrorArray = [];
    const aliasesData = props.inputMetaData?.aliases
      ? Object.entries(props.inputMetaData?.aliases).reduce(
          (prev, curr) => ({ ...prev, [curr[0]]: (curr[1]?.sourceValue === "" || curr[1]?.sourceValue === EMPTY_VAL) ? EMPTY_VAL : curr[1]?.sourceValue}),
          {}
        )
      : {};
    const variablesData = formulaVariables.reduce(
      (prev, curr) => ({
        ...prev,
        [curr?.name]: curr?.value,
      }),
      {}
    );
    const expressionData = Object.entries(formulaExpressions).reduce(
      (prev, curr) => {
        if(curr[1]?.formula !== null){
          return {...prev, [curr[0]]: curr[1]}
        } else
        return { ...prev };
      },
      {}
    );
    const payload = {
      alias: aliasesData,
      variables: variablesData,
      expression: expressionData,
    };

     getToken(instance, sasApiRequest)
      .then((data) => {
        const token = data?.accessToken;
        postFormulaExecutionRequest(token, payload)
          .then((res) => {
            dispatch(resetSiplLiplValues())
            res.data?.success?.map((e)=> e?.expression !== null && e?.formula !== null && e?.error !== "" && e?.error !== NULL_BINDING && expressionErrorArray.push(e.error));
            res.data?.success?.map((e)=> e?.expression !== null && dispatch(
              updateExpressionValue({
                Value: e?.error === NULL_BINDING ? EMPTY_VAL : e?.value,
                key: e?.expression,
                errorMessage: e?.error === NULL_BINDING ? null : e?.error,
              })
            ))
          })
          .catch((error) => {});
      })
      .catch((error) => {});
  };

  const submitClickHandler = () => {
    expressionErrorArray = [];
    const verifyVariableError =
      formulaVariables.filter((e) => e.errors !== null).length > 0;
      const aliasesData = props.inputMetaData?.aliases
      ? Object.entries(props.inputMetaData?.aliases).reduce(
          (prev, curr) => ({ ...prev, [curr[0]]: (curr[1]?.sourceValue === "" || curr[1]?.sourceValue === EMPTY_VAL) ? EMPTY_VAL : curr[1]?.sourceValue}),
          {}
        )
      : {};
    const variablesData = formulaVariables.reduce(
      (prev, curr) => ({
        ...prev,
        [curr?.name]: curr?.value,
      }),
      {}
    );
    const expressionData = Object.entries(formulaExpressions).reduce(
      (prev, curr) => {
        if(curr[1]?.formula !== null){
          return {...prev, [curr[0]]: curr[1]}
        } else
        return { ...prev };
      },
      {}
    );
    const payload = {
      alias: aliasesData,
      variables: variablesData,
      expression: expressionData,
    };

     getToken(instance, sasApiRequest)
      .then((data) => {
        const token = data?.accessToken;
        postFormulaExecutionRequest(token, payload)
          .then((res) => {
            dispatch(resetSiplLiplValues())
            res.data?.success?.map((e)=> e?.expression !== null && e?.formula !== null && e?.error !== "" && e?.error !== NULL_BINDING && expressionErrorArray.push(e?.error));
            res.data?.success?.map((e)=> e?.expression !== null && dispatch(
              updateExpressionValue({
                Value: e?.error === NULL_BINDING ? EMPTY_VAL : e?.value,
                key: e?.expression,
                errorMessage: e?.error === NULL_BINDING ? null : e?.error,
              })
            ))
            if (verifyVariableError || expressionErrorArray.length > 0) {
              verifyAllInputs();
            } else {
              const updatedFormulaData = {
                variables: formulaVariables,
                ...formulaExpressions,
              };
              props.setInputMetaData({
                ...props.inputMetaData,
                formulas: updatedFormulaData,
              });
              props.setFormulaDialogResults(formulaExpressions);
              props.setShowFormulaDialog(false);
              dispatch(resetFormulas());
            }
          })
          .catch((error) => {});
      })
      .catch((error) => {});
  };

  const addVariableClickHandler = () => {
    let idNumber;
    if (formulaVariables.length > 0) {
      const lastVariable = formulaVariables.slice(-1);
      idNumber = +lastVariable[0].order + 1;
    } else {
      idNumber = 1;
    }
    dispatch(addVariable(idNumber));
    props.setIsDirty(true);
  };

  const removeVariableClickHandler = (index) => {
    let formulaVariablesDuplicate = [...formulaVariables];
    formulaVariablesDuplicate.splice(index, 1);
    dispatch(removeVariable({ value: formulaVariablesDuplicate }));
    dispatch(
      updateDeletedVariableName([...formulaVariables].splice(index, 1).pop())
    );
    props.setIsDirty(true);
  };

  const clearAllClickHandler = () => {
    dispatch(resetFormulas());
    dispatch(makeFormDirty(true));
    props.setIsDirty(true);
  };

  const updateVariableName = (Name, index) => {
    dispatch(updateVariable({ Name, index }));
    props.setIsDirty(true);
  };

  const updateVariableVal = (Value, index) => {
    if (isNaN(Value)) return;
    dispatch(updateVariableValue({ Value, index, bindingKey: false }));
    props.setIsDirty(true);
  };

  const bindingIconClickHandler = (e) => {
    setSelectedParameterName(e?.name);
    setSelectedOrder(e?.order);
    setOpenDataBindingPopup(true);
  };

  const boundDataCallBack = (
    data,
    path,
    sourceParamValue,
    sourceParamUnitValue,
    sourceNodeId,
    taskName
  ) => {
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
    const Value = `${ALIAS_START}${addBindingToMetaData(
      props.inputMetaData,
      props.setInputMetaData,
      pathWithOutNodeLabel,
      sourceNodeId,
      sourceParamValue,
      sourceParamUnitValue
    )}${ALIAS_END}`;
    const index = formulaVariables.findIndex((e) => e.order === selectedOrder);
    dispatch(updateVariableValue({ Value, index, bindingKey: true }));
    setUnitValue([]);
    setOpenDataBindingPopup(false);
    props.setIsDirty(true);
    dispatch(resetSiplLiplValues());
  };

  const resolveBoundedPath = (item) => {
    const aliaseData = getAliasesData(item, props.inputMetaData);
    const result = props.nodes.filter(
      (e) => e.data.id == aliaseData.sourceNodeId
    );
    return `${result[0]?.data?.label}.${aliaseData?.path}(${
      aliaseData?.sourceValue ? aliaseData?.sourceValue : EMPTY_VAL
    } ${aliaseData?.sourceUnit})`;
  };

  const expressionSuggestion = (val, key) => {
    if (typeof val !== STRING || val.trim() === "") return null;
    const predefinedListFromDB =
      predefinedLiplSiplData.predefined_expression.find(
        (e) => e.param_name === key
      );
    const modifiedPredefinedList = predefinedListFromDB?.expression_val.map(
      (e) => {
        if (e !== CUSTOM) return { name: e.replaceAll(PIPE, COMMA) };
      }
    );
    const foundValues = [...modifiedPredefinedList, ...formulaVariables].filter(
      (e) => e?.name?.startsWith(val)
    );
    if (foundValues.length === 0) return null;
    return foundValues.map((e, index) => ({ id: index + 1, label: e.name }));
  };

  const expressionNameOnChangeHandler = (Name, key) => {
    let enteredName = Name.length > 0 ? Name : null;
    dispatch(updateExpressionName({ Name: enteredName, key }));
    props.setIsDirty(true);
  };

  const expressionNameOnBlurHandler = (name, key) => {
    let errorMessage = validateExpressionName(name, formulaVariables);
    dispatch(updateExpressionNameError({ key: key, errorMessage }));
  };

  const variableNameOnBlurHandler = (value, index) => {
    verifyAllInputs();
  };

  const onEditBindingHandler = () => {
    setOpenDataBindingPopup(true);
  };

  const onDeleteBindingHandler = () => {
    dispatch(
      updateVariableValue({
        Value: "",
        index: editOrDeleteIndex,
        bindingKey: false,
      })
    );
    resetBindingData();
    props.setIsDirty(true);
  };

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
        isBinding: true,
      },
    };
    setSelectedOrder(obj?.order);
    setEditOrDeleteIndex(index);
    setSelectedParameterName(obj.name);
    setBindingItemData({ ...parameterValues });
    setSourceNodeName(result?.data?.label);
    setUnitValue([]);
  };

  const handleBindingNavigation = (index) => {
    setEditOrDeleteIndex(index);
    if (formulaDirtyPopup || props.isDirty) {
      setOpenConfirmationDialog(true);
    } else {
      closingBindingPopup(index);
    }
  };

  const closingBindingPopup = (index) => {
    const parameterValue =
      formulaVariables[editOrDeleteIndex]?.value ||
      formulaVariables[index]?.value;
    const aliaseData = getAliasesData(parameterValue, props.inputMetaData);
    const result = props.nodes.find((data) => {
      return data?.id == aliaseData?.sourceNodeId;
    });
    props.setSearchParams({ expand: result?.data?.label.toLowerCase() });
    props.setIsDirty(false)
    props.setShowFormulaDialog(false);
    setEditOrDeleteIndex(-1);
  };

  const resetBindingData = () => {
    setEditOrDeleteIndex(-1);
    setSelectedParameterName("");
    setBindingItemData({});
    setSourceNodeName("");
    setBoundedPath("");
    setUnitValue([]);
  };

  const evaluateClickHandler = () => {
    expressionValueChanger();
  };

  const handleSnackClose = (e, reason) => {
    if (reason === CLICK_AWAY) return;
    dispatch(updateSnackDetails({ status: false, message: "", variant: "" }));
  };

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
    expressionNameOnBlurHandler,
    variableNameOnBlurHandler,
    boundedPath,
    anchorEl,
    setAnchorEl,
    onEditBindingHandler,
    onDeleteBindingHandler,
    handleBindingRightClick,
    handleBindingNavigation,
    openConfirmationDialog,
    setOpenConfirmationDialog,
    closingBindingPopup,
    evaluateClickHandler,
    loadingPredefinedLiplSipl,
    handleSnackClose,
    snackBarMessage,
    snackBarStatus,
    snackBarVariant,
    verifySiplExpressionError,
    verifyLiplExpressionError,
    validationIconDisplay,
    openCloseConfirmationDialog,
    setOpenCloseConfirmationDialog,
    closeFormulaDialog
  };
};

export default useFormulasDialog;

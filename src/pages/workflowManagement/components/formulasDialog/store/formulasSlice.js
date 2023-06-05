import { createSlice } from "@reduxjs/toolkit";
import { LIPL, SIPL, SIPLANDLIPLINITIALSTATE } from "core/constants";

const initialState = {
  isFromulaFormDirty: false,
  formulaDataBindingPopup: false,
  defaultVariables: [],
  variables: [],
  expressions: {
    SIPL: SIPLANDLIPLINITIALSTATE,
    LIPL: SIPLANDLIPLINITIALSTATE,
  },
  variableFormErrors: {},
  expressionFormErrors: {},
  deletedVariable: "",
  snackStatus: false,
  snackMessage: "",
  snackVariant: "",
  dataLoader: false,
  submitButtonClicked: false,
  displayIcon: false
};

export const formulasSlice = createSlice({
  name: "formulasStore",
  initialState,
  reducers: {
    loadInitialLIPLExpression: (state, action) => {
      state.expressions[LIPL] = { ...action.payload };
      state.dataLoader = true;
    },
    loadInitialSIPLExpression: (state, action) => {
      state.expressions[SIPL] = { ...action.payload };
    },
    loadInitialVariables: (state, action) => {
      state.variables = [...action.payload];
    },
    loadDefaultVairables: (state, action) => {
      state.defaultVariables = [...action.payload];
    },
    addVariable: (state, action) => {
      state.variables.push({ order: action.payload, name: "", value: "" });
      state.isFromulaFormDirty = true;
      state.displayIcon = false;
    },
    updateVariable: (state, action) => {
      const { Name, index } = action.payload;
      state.variables[index].name = Name;
      state.expressions[SIPL].value = null;
      state.expressions[LIPL].value = null;
      state.isFromulaFormDirty = true;
      state.displayIcon = false;
    },
    updateVariableValue: (state, action) => {
      const { Value, index, bindingKey } = action.payload;
      state.variables[index].value = Value;
      state.isFromulaFormDirty = true;
      state.displayIcon = false;
      state.variables[index].isBinding = bindingKey;
      state.expressions[SIPL].value = null;
      state.expressions[LIPL].value = null;
    },
    updateExpressionName: (state, action) => {
      const { Name, key } = action.payload;
      state.expressions[key].formula = Name;
      state.isFromulaFormDirty = true;
      state.displayIcon = false;
      state.expressions[SIPL].value = null;
      state.expressions[LIPL].value = null;
    },
    updateExpressionValue: (state, action) => {
      const { Value, key, errorMessage } = action.payload;
      state.expressions[key].value = Value;
      state.expressions[key].errors = errorMessage;
      state.displayIcon = true
    },
    removeVariable: (state, action) => {
      state.variables = [...action.payload.value];
      state.isFromulaFormDirty = true;
      state.displayIcon = false;
      state.expressions[SIPL].value = null;
      state.expressions[LIPL].value = null;
    },
    updateVariableNameError: (state, action) => {
      const { errorMessage, index } = action.payload;
      state.variables[index].errors = errorMessage;
    },
    updateDeletedVariableName: (state, action) => {
      state.deletedVariable = action.payload;
    },
    makeFormDirty: (state, action) => {
      state.isFromulaFormDirty = action.payload;
    },
    updateSnackDetails: (state, action) => {
      const { status, message, variant } = action.payload;
      state.snackStatus = status;
      state.snackMessage = message;
      state.snackVariant = variant;
    },
    updateExpressionNameError: (state, action)=>{
      const { key, errorMessage } = action.payload;
      state.expressions[key].errors = errorMessage;
    },
    updateSubmitButtonStatus: (state,action) => {
      state.submitButtonClicked = action.payload
    },
    resetFormulas: (state) => {
      state.variables = [];
      state.expressions = {
        SIPL: SIPLANDLIPLINITIALSTATE,
        LIPL: SIPLANDLIPLINITIALSTATE,
      };
    },
    resetSiplLiplValues: (state) => {
      state.expressions[SIPL].errors = null;
      state.expressions[SIPL].value = null;
      state.expressions[LIPL].errors = null;
      state.expressions[LIPL].value = null;
    }
  },
});

export const {
  loadDefaultVairables,
  addVariable,
  updateVariable,
  updateVariableValue,
  removeVariable,
  resetFormulas,
  updateVariableNameError,
  loadInitialVariables,
  loadInitialLIPLExpression,
  loadInitialSIPLExpression,
  updateExpressionName,
  updateExpressionValue,
  updateDeletedVariableName,
  makeFormDirty,
  displayConfirmationPopup,
  updateSnackDetails,
  updateExpressionNameError,
  updateSubmitButtonStatus,
  resetSiplLiplValues
} = formulasSlice.actions;

export default formulasSlice.reducer;

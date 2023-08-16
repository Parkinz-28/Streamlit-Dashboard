import { createSlice } from "@reduxjs/toolkit";
import { LIPL, SIPL, SIPLANDLIPLINITIALSTATE } from "core/constants";

const initialState = {
  isFromulaFormDirty: false,
  formulaDataBindingPopup: false,
  masterVariables: [],
  suggestedVariables: [],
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
  initialDraftStatus: false,
  displayIcon: false,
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
    loadMasterVariables: (state, action) => {
      state.masterVariables = [...action.payload];
    },
    updatedAutoBindingVariables: (state,action) => {
      state.variables = [...state.variables, action.payload];
    },
    loadSuggestedVariables: (state, action) => {
      const { masterVariables, suggestedVariables } = action.payload;
      state.masterVariables = masterVariables;
      state.suggestedVariables = suggestedVariables;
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
      if (errorMessage){
        state.variables[index].value = '';
        state.variables[index].isBinding=false;
      }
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
    updateExpressionNameError: (state, action) => {
      const { key, errorMessage } = action.payload;
      state.expressions[key].errors = errorMessage;
    },
    updateInitialDraftStatus: (state, action) => {
      state.initialDraftStatus = action.payload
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
  loadMasterVariables,
  loadSuggestedVariables,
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
  updateInitialDraftStatus,
  resetSiplLiplValues,
  updatedAutoBindingVariables
} = formulasSlice.actions;

export default formulasSlice.reducer;

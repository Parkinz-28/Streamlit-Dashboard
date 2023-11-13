import { createSlice } from "@reduxjs/toolkit";
import { ALIASES, ALIAS_END, ALIAS_START, LIPL, SIPL, SIPLANDLIPLINITIALSTATE } from "core/constants";
import { handleAutoBinding } from './formulas.utilities';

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
  dataLoader: false,
  initialDraftStatus: false,
  displayIcon: false,
  aliases: {}
};

export const formulasSlice = createSlice({
  name: "formulasStore",
  initialState,
  reducers: {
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
    updateFormulaVariable: (state,action) => {
      const { Name, index } = action.payload;
      const suggestedName = state.suggestedVariables.find((v) => v.variable?.toLowerCase() === Name.toLowerCase())?.variable || Name;
      state.variables[index].name = suggestedName;
      state.expressions[SIPL].value = null;
      state.expressions[LIPL].value = null;
      state.isFromulaFormDirty = true;
      state.displayIcon = false;
      handleAutoBinding(state,action,suggestedName);
    },
    updateVariable: (state, action) => {
      const { Name, index } = action.payload;
      const suggestedName = state.suggestedVariables.find((v) => v.variable?.toLowerCase() === Name.toLowerCase())?.variable || Name;
      state.variables[index].name = suggestedName;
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
    updateExpressionNameError: (state, action) => {
      const { key, errorMessage } = action.payload;
      state.expressions[key].errors = errorMessage;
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
    },
    updateFormulaMetaData: (state, action) => {
      const { key, value } = action.payload
      state.aliases = {
        ...state.aliases,
        [key] : value
      }
    },
    loadInitialValues: (state, action) => {
      const { Variables, SIPL, LIPL, initialDraftStatus, aliases } = action.payload;
      state.variables = [...Variables];
      state.expressions.LIPL = { ...LIPL };
      state.expressions.SIPL = { ...SIPL };
      state.dataLoader = true;
      state.aliases = aliases;
      state.initialDraftStatus = initialDraftStatus;
      state.isFromulaFormDirty = false;
    },
    deleteFormulaBindingAlias: (state, action) => {
      const aliasKey = action.payload.replace(ALIAS_START,"").replace(ALIAS_END,"");
      delete state.aliases[aliasKey];
    }
  },
});

export const {
  loadMasterVariables,
  loadSuggestedVariables,
  addVariable,
  updateFormulaVariable,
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
  updateExpressionNameError,
  updateInitialDraftStatus,
  resetSiplLiplValues,
  updatedAutoBindingVariables,
  updateInitialAliases,
  updateFormulaMetaData,
  loadInitialValues,
  deleteFormulaBindingAlias
} = formulasSlice.actions;

export default formulasSlice.reducer;

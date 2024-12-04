import { createSlice } from "@reduxjs/toolkit";
import { LIPL, SIPL, SIPLANDLIPLINITIALSTATE } from "@core/constants";
import { handleAutoBinding, validateAllVariables } from './formulas.utilities';
import { extractAliasName } from "@core/utilities/metaDataUtilities";

const defaultExpressions = {
  SIPL: SIPLANDLIPLINITIALSTATE,
  LIPL: SIPLANDLIPLINITIALSTATE,
};

const initialState = {
  isFromulaFormDirty: false,
  formulaDataBindingPopup: false,
  masterVariables: [],
  suggestedVariables: [],
  variables: [],
  expressions: defaultExpressions,
  variableFormErrors: {},
  expressionFormErrors: {},
  deletedVariable: "",
  dataLoader: false,
  initialDraftStatus: false,
  displayIcon: false,
  aliases: {},
  isFormSubmitted:false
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
      state.variables.push({ order: action.payload, name: "", value: "", errors:"",isBinding:false });
      state.isFromulaFormDirty = true;
      state.displayIcon = false;
    },
    updateExpressions: (state,action)=>{
      state.expressions = action.payload;
    },
    updateFormulaVariable: (state,action) => {
      const { Name, index, isEntryCompleted } = action.payload;
      const suggestedName = state.suggestedVariables.find((v) => v.variable?.toLowerCase() === Name.toLowerCase())?.variable || Name;
      state.variables[index].name = suggestedName;
      state.expressions[SIPL].value = null;
      state.expressions[LIPL].value = null;
      state.isFromulaFormDirty = true;
      state.displayIcon = false;
      if(isEntryCompleted){
        handleAutoBinding(state,action,suggestedName);
        validateAllVariables(state);
      }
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
      const { formula, Value, key, errorMessage } = action.payload;
      state.expressions[key].value = Value;
      state.expressions[key].errors = errorMessage;
      state.expressions[key].formula = formula;
      state.displayIcon = true
    },
    removeVariable: (state, action) => {
      state.variables = [...action.payload.value];
      state.isFromulaFormDirty = true;
      state.displayIcon = false;
      state.expressions[SIPL].value = null;
      state.expressions[LIPL].value = null;
      validateAllVariables(state);
    },
    submitForm:(state,action) => {
      validateAllVariables(state);
      state.isFormSubmitted = true;
    },
    resetFormSubmittion:(state)=>{
      state.isFormSubmitted = false;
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
      state.isFormSubmitted = false;
      state.aliases = {}
    },
    resetSiplLiplValues: (state) => {
      state.expressions = defaultExpressions;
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
      const aliasKey = extractAliasName(action.payload);
      delete state.aliases[aliasKey];
    }
  },
});

export const {
  updateExpressions,
  loadMasterVariables,
  loadSuggestedVariables,
  addVariable,
  updateFormulaVariable,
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
  deleteFormulaBindingAlias,
  submitForm,
  resetFormSubmittion
} = formulasSlice.actions;

export default formulasSlice.reducer;

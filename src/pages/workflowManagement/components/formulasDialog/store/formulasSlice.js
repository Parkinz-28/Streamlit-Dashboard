import { createSlice } from '@reduxjs/toolkit';
import { LIPL, SIPL } from 'core/constants';

const initialState = {
    isFromulaFormDirty: false,
    formulaDataBindingPopup: false,
    defaultVariables: [],
    variables: [],
    expressions: {
        SIPL: {
            formula: "",
            value: ""
        },
        LIPL: {
            formula: "",
            value: ""
        },
    },
    variableFormErrors: {},
    expressionFormErrors: {},
    deletedVariable: ""
}

export const formulasSlice = createSlice({
    name: 'formulasStore',
    initialState,
    reducers: {
        loadInitialLIPLExpression: (state, action) => {
            state.expressions[LIPL] = { ...state.expressions[LIPL], ...action.payload }
        },
        loadInitialSIPLExpression: (state, action) => {
            state.expressions[SIPL] = { ...state.expressions[SIPL], ...action.payload }
        },
        loadInitialVariables: (state, action) => {
            state.variables = [...action.payload]
        },
        loadDefaultVairables: (state, action) => {
            state.defaultVariables = [...action.payload];
        },
        addVariable: (state, action) => {
            state.variables.push({ order: action.payload, name: "", value: "" });
            state.isFromulaFormDirty = true;
        },
        updateVariable: (state, action) => {
            const { Name, index } = action.payload;
            state.variables[index].name = Name;
            state.isFromulaFormDirty = true;
        },
        updateVariableValue: (state, action) => {
            const { Value, index, bindingKey } = action.payload;
            state.variables[index].value = Value;
            state.isFromulaFormDirty = true;
            state.variables[index].isBinding = bindingKey
        },
        updateExpressionName: (state, action) => {
            const { Name, key } = action.payload;
            state.expressions[key].formula = Name;
            state.isFromulaFormDirty = true;
        },
        updateExpressionValue: (state, action) => {
            const { Value, key } = action.payload;
            state.expressions[key].value = Value;
            state.isFromulaFormDirty = true;
        },
        removeVariable: (state, action) => {
            state.variables = [...action.payload.value]
            state.isFromulaFormDirty = true;
        },
        updateVariableNameError: (state, action) => {
            const { errorMessage, index } = action.payload;
            state.variables[index].errors = errorMessage
        },
        updateDeletedVariableName: (state, action) => {
            state.deletedVariable = action.payload;
        },
        makeFormDirty: (state, action) => {
            state.isFromulaFormDirty = true
        },
        resetFormulas: (state) => initialState,
    }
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
    displayConfirmationPopup
} = formulasSlice.actions;

export default formulasSlice.reducer;
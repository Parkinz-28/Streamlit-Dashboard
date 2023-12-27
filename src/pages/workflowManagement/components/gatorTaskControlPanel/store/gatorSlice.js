import { createSlice } from "@reduxjs/toolkit";
import {
    handleErrors,
    updateErrorsWhileDeletion
} from "./gator.utils";

const initialState = {
    gatorRenderData: null,
    gatorDataValues: null,
    InputMetadata: {
        aliases: {},
        formulas: {
            variables: [],
            parameters: [],
        }
    },
    IsAggreInputDirty: false,
    isInputsHasAnyValidationErrors: false,
    gatorPulledWorkspaceVersion: 0,
    releaseNotes: "",
    releaseStatus: ""
};


export const gatorSlice = createSlice({
    name: "gatorStore",
    initialState,
    reducers: {
        setGatorRenderData: (state, action) => {
            state.gatorRenderData = action.payload;
        },
        setGatorValuesData: (state, action) => {
            state.gatorDataValues = action.payload;
        },
        setAggregatorMetaData: (state, action) => {
            state.InputMetadata = action.payload;
        },
        updatevalues: (state, action) => {
            const { value, param, column } = action.payload;
            let groupKey = `${column.key}-${param.key}`;
            state.gatorDataValues[groupKey].value = value;
            state.IsAggreInputDirty = true;
            let errors = handleErrors(
                value, param, false
            );
            if (errors) {
                state.gatorDataValues[groupKey]["errors"] = errors;
            }
            if(!errors && state.gatorDataValues[groupKey]["errors"]){
                delete state.gatorDataValues[groupKey]["errors"];
            }
            const hasAnyError = updateErrorsWhileDeletion(state.gatorDataValues);
            state.isInputsHasAnyValidationErrors = hasAnyError;

        },
        updatedBindingValuesinAggIntTable: (state, action) => {
            const { groupKey, param, value, metaDataKey, aliasesData } = action.payload;
            state.gatorDataValues[groupKey].value = value.value;
            state.gatorDataValues[groupKey]["isBinding"] = true;
            state.gatorDataValues[groupKey]["isVectorGenerated"] = false;
            state.gatorDataValues[groupKey]["isFormulaGenerated"] = false;
            state.InputMetadata.aliases[metaDataKey] = aliasesData;
            state.IsAggreInputDirty = true;
            let errors = handleErrors(
                value, param, true, aliasesData.sourceValue
            );
            if (errors) {
                state.gatorDataValues[groupKey]["errors"] = errors;
            }
        },
        removeBindingValueInControlPanel: (state, action) => {
            const { groupKey, valueToBeDeleted } = action.payload;
            state.gatorDataValues[groupKey].value = "";
            state.gatorDataValues[groupKey]["isBinding"] = false;
            state.gatorDataValues[groupKey]["isVectorGenerated"] = false;
            state.gatorDataValues[groupKey]["isFormulaGenerated"] = false;
            delete state.InputMetadata.aliases[valueToBeDeleted];
            state.IsAggreInputDirty = true;
        },
        updateFormulaValuesInControlPanel: (state, action) => {
            const { formulaUpdateControlPanel, aliasesList, variablesList, expressionList } = action.payload;
            state.gatorDataValues = formulaUpdateControlPanel;
            state.InputMetadata.aliases = aliasesList;
            state.InputMetadata.formulas.variables = variablesList;
            state.InputMetadata.formulas.parameters = expressionList;
            state.IsAggreInputDirty = true;
        },
        setAggregatorPanelDirty: (state, action) => {
            state.IsAggreInputDirty = action.payload
        },
        resetAggregatorErrors: (state, action) => {
            state.isInputsHasAnyValidationErrors= false;
        },
        setReleaseNotesAndVersion: (state,action) => {
            let {version, releaseNotes, releaseStatus} = action.payload;
            state.gatorPulledWorkspaceVersion = version;
            state.releaseNotes = releaseNotes;
            state.releaseStatus = releaseStatus;
        }
    }
});

export const {
    setGatorRenderData,
    setGatorValuesData,
    updatevalues,
    updatedBindingValuesinAggIntTable,
    removeBindingValueInControlPanel,
    setAggregatorPanelDirty,
    setAggregatorMetaData,
    resetAggregatorErrors,
    setReleaseNotesAndVersion,
    updateFormulaValuesInControlPanel
} = gatorSlice.actions;


export default gatorSlice.reducer;
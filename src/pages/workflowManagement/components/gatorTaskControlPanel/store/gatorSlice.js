import { createSlice } from "@reduxjs/toolkit";
import {
    handleErrors
} from "./gator.utils";
import { fabClasses } from "@mui/material";

const initialState = {
    gatorRenderData: null,
    gatorDataValues: null,
    InputMetadata: {
        aliases: {},
    }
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
        updatevalues: (state, action) => {
            const { value, param, column } = action.payload;
            let groupKey = `${column.key}-${param[0]}`;
            state.gatorDataValues[groupKey].value = value;
            let errors = handleErrors(
                value, param, column.key
            );
            if (errors) {
                state.gatorDataValues[groupKey]["errors"] = errors;
            }
        },
        updatedBindingValuesinAggIntTable: (state, action) => {
            const { groupKey, valueKey, updateKey, value, metaDataKey, aliasesData } = action.payload;
            state.gatorDataValues[groupKey].value = value.value;

            state.gatorDataValues[groupKey]["unit_conversion"] = value.unit_conversion;
            state.gatorDataValues[groupKey]["isBinding"] = true;
            state.gatorDataValues[groupKey]["isVectorGenerated"] = false;
            state.gatorDataValues[groupKey]["isFormulaGenerated"] = false;
            state.InputMetadata.aliases[metaDataKey] = aliasesData;
        },
        removeBindingValueInControlPanel: (state, action) => {
            const { groupKey, valueToBeDeleted } = action.payload;
            state.gatorDataValues[groupKey].value = "";
            state.gatorDataValues[groupKey]["isBinding"] = false;
            state.gatorDataValues[groupKey]["isVectorGenerated"] = false;
            state.gatorDataValues[groupKey]["isFormulaGenerated"] = false;
            delete state.gatorDataValues[groupKey]["unit_conversion"]
            delete state.InputMetadata.aliases[valueToBeDeleted];
           
        }
    }
});

export const {
    setGatorRenderData,
    setGatorValuesData,
    updatevalues,
    updatedBindingValuesinAggIntTable,
    removeBindingValueInControlPanel
} = gatorSlice.actions;


export default gatorSlice.reducer;
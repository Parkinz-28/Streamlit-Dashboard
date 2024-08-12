import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    isOpenControlPanel: false
};

export const controlPanelSlice = createSlice({
    name: "controlPanelStore",
    initialState,
    reducers: {
        openControlPanel: (state) => {
            state.isOpenControlPanel = true;
        },
        closeControlPanel: (state) => {
            state.isOpenControlPanel = false;
        },
    },
});

export const {
    openControlPanel,
    closeControlPanel 
} = controlPanelSlice.actions;

export default controlPanelSlice.reducer;

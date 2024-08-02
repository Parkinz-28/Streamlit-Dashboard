import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    isOpenRequestToJoinDialog: false,
    projectId: null
};

export const requestToJoinSlice = createSlice({
    name: "requestToJoinStore",
    initialState,
    reducers: {
        openRequestTojoinDialog: (state, action) => {
            const { projectId } = action.payload;
            state.isOpenRequestToJoinDialog = true;
            state.projectId = projectId;
        },
        closeRequestTojoinDialog: (state) => {
            state.isOpenRequestToJoinDialog = false;
            state.projectId = null;
        },
    },
});

export const {
    openRequestTojoinDialog,
    closeRequestTojoinDialog 
} = requestToJoinSlice.actions;

export default requestToJoinSlice.reducer;

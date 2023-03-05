import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    projectIconClick: false,
    isWorkSpaceSavedOrNot: true,
    workSpaceMsg: '',
    showWorkSpaceMsg: false,
    variant: '',
    isControlPanelChangesSaved: false
}

export const workspaceManagementSlice = createSlice({
    name: 'workSpaceSaveInfo',
    initialState,
    reducers: {
        setProjectIconClick: (state, action) => {
            state.projectIconClick = action.payload;
        },
        setWorkSpaceStatus: (state, action) => {
            state.isWorkSpaceSavedOrNot = action.payload;
        },
        setWorkSpaceMsg: (state, action) => {
            state.workSpaceMsg = action.payload.workSpaceMsg;
            state.showWorkSpaceMsg = action.payload.showWorkSpaceMsg;
            state.variant = action.payload.variant;
        },
        setControlPanelStatus: (state, action) => {
            state.isControlPanelChangesSaved = action.payload;
        }
    }
});

export const { setWorkSpaceMsg, setProjectIconClick, setWorkSpaceStatus, setControlPanelStatus } = workspaceManagementSlice.actions;

export default workspaceManagementSlice.reducer;
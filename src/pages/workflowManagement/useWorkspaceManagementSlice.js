import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    projectIconClick: false,
    isWorkSpaceSavedOrNot: true,
    workSpaceMsg: '',
    showWorkSpaceMsg: false,
    variant: '',
    isControlPanelChangesSaved: false,
    workSpaceId: '',
    reactFlowInstance: {},
    nodeSelected: {},
    saveButton:null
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
        },
        setWorkspaceId: (state, action) => {
            state.workSpaceId = action.payload;
        },
        setCanvasInstance: (state, action) => {
            state.reactFlowInstance = action.payload;
        },
        setSelectedNode: (state, action) => {
            state.nodeSelected = action.payload;
        },
        saveButton: (state, action) => {
            state.saveButton = action.payload;
        },
    }
});

export const { setWorkSpaceMsg, setProjectIconClick, setWorkSpaceStatus, setControlPanelStatus, setWorkspaceId,setCanvasInstance,setSelectedNode,saveButton } = workspaceManagementSlice.actions;

export default workspaceManagementSlice.reducer;
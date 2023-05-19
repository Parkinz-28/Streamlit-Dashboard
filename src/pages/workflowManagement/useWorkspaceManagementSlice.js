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
    saveButton:null,
    removeUnsavedEdges:null,
    setTaskNodeFunc: null,
    saveDraftFunction:null,
    copiedNodeStatus:'Not saved',
    conformationPopUpState:{popupMessage:"", popupTitle:""},
    nodeStatus:''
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
        saveButton: (state, action) => {
            state.saveButton = action.payload;
        },
        removeUnsavedEdges: (state, action) => {
            state.removeUnsavedEdges = action.payload;
        },
        setTaskNodeFunc: (state, action) => {
            state.setTaskNodeFunc = action.payload;
        },
        saveDraftFunction: (state, action) => {
            state.saveDraftFunction = action.payload;
        },
        checkCopiedNodeStatus: (state, action) => {
            state.copiedNodeStatus = action.payload
        },
        conformationPopUpState: (state, action) => {
            state.conformationPopUpState = action.payload;
        },
        setNodeExecutionStatus: (state, action) => {
            state.nodeStatus = action.payload;
        }
    }
});

export const {
    setWorkSpaceMsg,
    setProjectIconClick,
    setWorkSpaceStatus,
    setControlPanelStatus,
    setWorkspaceId,
    setCanvasInstance,
    setSelectedNode,
    saveButton,
    removeUnsavedEdges,
    setTaskNodeFunc,
    saveDraftFunction,
    checkCopiedNodeStatus,
    conformationPopUpState,
    setNodeExecutionStatus,
} = workspaceManagementSlice.actions;

export default workspaceManagementSlice.reducer;
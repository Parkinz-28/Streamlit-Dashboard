import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    isOpenProjectHistoryDialog: false,
    projectId: null,
    openProjectHistory: false,
    auditData: {},
    auditResponse: false,
    auditInitialData: "",
    auditLastSeen: "",
    openTaskHistoryView: false,
    taskData: {},
    taskResponse: false,
    taskInitialData: "", 
    taskLastSeen: "",
    openCanvasHistoryView: false,
    canvasData: {},
    canvasResponse: false, 
    canvasInitialData: "", 
    canvasLastSeen: "",
    taskComponentName: "",
    aggInstanceId: "",
    historyTitle: ""
};

export const projectHistorySlice = createSlice({
    name: "projectHistoryStore",
    initialState,
    reducers: {
        openProjectHistoryDialog: (state, action) => {
            state.isOpenProjectHistoryDialog  = action.payload;
        },
        closeProjectHistoryDialog: (state, action) => {
            state.isOpenProjectHistoryDialog = action.payload;
        },
        setOpenProjectHistory: (state, action) => {
            state.openProjectHistory = action.payload;
        },
        setAuditData: (state, action) => {
            state.auditData = action.payload
        },
        setAuditResponse: (state, action) => {
            state.auditResponse = action.payload
        },
        setAuditInitialData: (state, action) => {
            state.auditInitialData = action.payload
        },
        setAuditLastSeen: (state, action) => {
            state.auditLastSeen = action.payload 
        },
        setOpenTaskHistoryView: (state, action) => {
            state.openTaskHistoryView = action.payload
        },
        setTaskData: (state, action) => {
            state.taskData = action.payload
        },
        setTaskResponse: (state, action) => {
            state.taskResponse = action.payload
        },
        setTaskInitialData: (state, action) => {
            state.taskInitialData = action.payload
        },
        setTaskLastSeen: (state, action) => {
            state.taskLastSeen = action.payload 
        },
        setTaskComponentName: (state, action) => {
            state.taskComponentName = action.payload
        },
        setOpenCanvasHistoryView: (state, action) => {
            state.openCanvasHistoryView = action.payload
        },
        setCanvasData: (state, action) => {
            state.canvasData = action.payload
        },
        setCanvasResponse: (state, action) => {
            state.canvasResponse = action.payload
        },
        setCanvasInitialData: (state, action) => {
            state.canvasInitialData = action.payload
        },
        setCanvasLastSeen: (state, action) => {
            state.canvasLastSeen = action.payload 
        },
        setAggInstanceId: (state, action) => {
            state.aggInstanceId = action.payload
        },
        setHistoryTitle: (state, action) => {
            state.historyTitle = action.payload
        }
    }
});

export const {
    openProjectHistoryDialog,
    closeProjectHistoryDialog,
    setOpenProjectHistory,
    setAuditData,
    setAuditResponse,
    setAuditInitialData,
    setAuditLastSeen,
    setOpenTaskHistoryView,
    setTaskData,
    setTaskResponse,
    setTaskInitialData,
    setTaskLastSeen,
    setTaskComponentName,
    setOpenCanvasHistoryView,
    setCanvasData,
    setCanvasResponse,
    setCanvasInitialData,
    setCanvasLastSeen,
    setAggInstanceId,
    setHistoryTitle
} = projectHistorySlice.actions;

export default projectHistorySlice.reducer;

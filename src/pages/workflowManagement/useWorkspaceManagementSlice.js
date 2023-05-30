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
    saveButton: null,
    removeUnsavedEdges: null,
    setTaskNodeFunc: null,
    saveDraftFunction: null,
    copiedNodeStatus: 'Not saved',
    conformationPopUpState: { popupMessage: "", popupTitle: "" },
    nodeStatus: '',
    majorVersion: null,
    allVersions: [],
    selectedDropDownVersion: "",
    showVersionPopup: false,
    getInitialEdges: [],
    createEdgesFunction: null,
    deleteEdgesFunction: null,
    discardDraftFunction: null,
    arrestInputJSON: { "input": {} },
    generateArresterData: {},
    siplandliplinputs: { "input": {} },
    currentSharingParam: [],
    insertValueToggle: false,
    isDirtyArresterTable: false,
    handleEdgesOnEdit: null,
    saveDraftAggregator: false,
    isPublished: false,
    integratorResourceData: {}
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
        },
        setAllVersions: (state, action) => {
            state.allVersions = action.payload;
        },
        setMajorVersion: (state, action) => {
            state.majorVersion = action.payload;
        },
        setSelectedDropdownVersion: (state, action) => {
            state.selectedDropDownVersion = action.payload;
        },
        setShowVersionPopup: (state, action) => {
            state.showVersionPopup = action.payload;
        },
        setArresterInputJSON: (state, action) => {
            state.arrestInputJSON = action.payload;
        },
        updateArresterInputValue: (state, action) => {
            const { key, inputvalue, itemKey } = action.payload;
            state.arrestInputJSON.input[key][itemKey].value = inputvalue;
        },
        setGenerateArresterData: (state, action) => {
            state.generateArresterData = action.payload;
        },
        setSIPLandLIPLInputs: (state, action) => {
            state.siplandliplinputs = action.payload;
        },
        setCurrentSharingParams: (state, action) => {
            state.currentSharingParam = action.payload;
        },
        setInsertValueButtonDisable: (state, action) => {
            state.insertValueToggle = action.payload;
        },
        setArresterErrorMessage: (state, action) => {
            const { object, isError } = action.payload;
            const key = object?.groupKey;
            state.arrestInputJSON.input[key]['isErrorMessages'] = isError;
        },
        updateSiplandLiplParams: (state, action) => {
            const { key, inputvalue, itemKey } = action.payload;
            state.siplandliplinputs.input[key][itemKey].value = inputvalue;
        },
        setCurrentParamErrors: (state, action) => {
            const { index, isError } = action.payload;
            state.currentSharingParam[index]['isErrorMessages'] = isError;
        },
        updateCurrentSharingParams: (state, action) => {
            const { key, itemKey, inputvalue } = action.payload;
            state.currentSharingParam.map(e => {
                if (e.groupKey === key) {
                    e[itemKey].value = inputvalue
                }
            })
        },
        resetCurrentSharingParams: (state, action) => {
            state.siplandliplinputs.input.columnsSIPL.value.value = '';
            state.siplandliplinputs.input.CordCurrentSIPL.value.value = '';
        },
        setIsDirtyArresterTable: (state, action) => {
            state.isDirtyArresterTable = action.payload
        },
        getInitialEdges: (state, action) => {
            state.getInitialEdges = action.payload;
        },
        createEdgesFunction: (state, action) => {
            state.createEdgesFunction = action.payload;
        },
        deleteEdgesFunction: (state, action) => {
            state.deleteEdgesFunction = action.payload;
        },
        discardDraftFunction: (state, action) => {
            state.discardDraftFunction = action.payload;
        },
        handleEdgesOnEdit: (state, action) => {
            state.handleEdgesOnEdit = action.payload;
        },
        setSaveDraftAggregator: (state, action) => {
            state.saveDraftAggregator = action.payload;
        },
        setIsPublished: (state, action) => {
            state.isPublished = action.payload;
        },
        setIntegratorResourceData: (state, action) => {
            state.integratorResourceData = action.payload;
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
    setAllVersions,
    setMajorVersion,
    setSelectedDropdownVersion,
    setShowVersionPopup,
    getInitialEdges,
    discardDraftFunction,
    deleteEdgesFunction,
    createEdgesFunction,
    setArresterInputJSON,
    setSIPLandLIPLInputs,
    setIsDirtyArresterTable,
    setGenerateArresterData,
    setCurrentParamErrors,
    setCurrentSharingParams,
    setArresterErrorMessage,
    setInsertValueButtonDisable,
    updateArresterInputValue,
    updateCurrentSharingParams,
    handleEdgesOnEdit,
    updateSiplandLiplParams,
    setSaveDraftAggregator,
    setIsPublished,
    resetCurrentSharingParams,
    setIntegratorResourceData
} = workspaceManagementSlice.actions;

export default workspaceManagementSlice.reducer;
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  projectIconClick: false,
  isWorkSpaceSavedOrNot: true,
  workSpaceMsg: "",
  showWorkSpaceMsg: false,
  variant: "",
  isControlPanelChangesSaved: false,
  workSpaceId: "",
  reactFlowInstance: {},
  saveButton: null,
  removeUnsavedEdges: null,
  setTaskNodeFunc: null,
  saveDraftFunction: null,
  copiedNodeStatus: "Not saved",
  conformationPopUpState: { popupMessage: "", popupTitle: "" },
  nodeStatus: "",
  majorVersion: null,
  allVersions: [],
  selectedDropDownVersion: "",
  showVersionPopup: false,
  getInitialEdges: [],
  createEdgesFunction: null,
  deleteEdgesFunction: null,
  discardDraftFunction: null,
  arrestInputJSON: { input: {} },
  generateArresterData: {},
  siplandliplinputs: { input: {} },
  currentSharingParam: [],
  insertValueToggle: false,
  isDirtyArresterTable: false,
  handleEdgesOnEdit: null,
  saveDraftAggregator: false,
  isPublished: false,
  integratorResourceData: {},
  showFormulaIcon: false,
  overRideFlag: false,
  versionClick: false,
  versionClose: false,
  handleSaveFunc:null,
  studyStatus: "",
  saveEdgesInStorage:null,
  getEdgesFromStorage:null
};

export const workspaceManagementSlice = createSlice({
  name: "workSpaceSaveInfo",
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
      state.copiedNodeStatus = action.payload;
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
    },
    displayFormulaIcon: (state, action) => {
      state.showFormulaIcon = action.payload;
    },
    setOverideFlag: (state, action) => {
      state.overRideFlag = action.payload;
    },
    setVersionClick: (state, action) => {
      state.versionClick = action.payload;
    },
    setVersionClose: (state, action) => {
      state.versionClose = action.payload;
    },
    handleSaveFunc: (state, action) => {
      state.handleSaveFunc = action.payload;
    },
    setStudyStatus: (state, action) => {
      state.studyStatus = action.payload;
    },
    saveEdgesInStorage: (state, action) => {
      state.saveEdgesInStorage = action.payload;
    },
    getEdgesFromStorage: (state, action) => {
      state.getEdgesFromStorage = action.payload;
    }
  },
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
  setIntegratorResourceData,
  displayFormulaIcon,
  setOverideFlag,
  setVersionClick,
  setVersionClose,
  handleSaveFunc,
  setStudyStatus,
  saveEdgesInStorage,
  getEdgesFromStorage
} = workspaceManagementSlice.actions;

export default workspaceManagementSlice.reducer;

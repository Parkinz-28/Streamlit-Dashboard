import { createSlice } from "@reduxjs/toolkit";
import { OUTDATED, CURRENT } from "@core/constants";
import { projectStatus } from "@core/enums";

const initialState = {
  projectIconClick: false,
  isWorkSpaceSavedOrNot: true,
  isControlPanelChangesSaved: false,
  workSpaceId: "",
  reactFlowInstance: {},
  saveButton: null,
  removeUnsavedEdges: null,
  setTaskNodeFunc: null,
  saveDraftFunction: null,
  copiedNodeStatus: "Not saved",
  conformationPopUpState: { popupMessage: "", popupTitle: "", delete: false },
  majorVersion: null,
  allVersions: [],
  selectedDropDownVersion: "",
  selectedDropdownVersionWorkspace: "",
  showVersionPopup: false,
  getInitialEdges: [],
  createEdgesFunction: null,
  deleteEdgesFunction: null,
  discardDraftFunction: null,
  handleEdgesOnEdit: null,
  isPublished: false,
  integratorResourceData: {},
  showFormulaIcon: false,
  overRideFlag: false,
  versionClick: false,
  versionClose: false,
  handleSaveFunc: null,
  studyStatus: "",
  saveEdgesInStorage: null,
  getEdgesFromStorage: null,
  copiedNodeCurrentStatus: "",
  isCurrentVersionPublished: false,
  isAggregatorPanelOpen: false,
  homeButtonClicked: false,
  outdatedPopup: false,
  outdatedPopupStatus: false,
  workspaceUpdatedAt: "",
  discardOnClick: false,
  onSaveDraftClick: false,
  workspaceUsedBy_UUID: {},
  workspaceChangesDoneBy: {},
  workspaceOutdated: "",
  releaseNotes: "",
  outputStatus: "",
  updatePullClicked: false,
  openPublishDialog: false,
  integratorStatusNode: [],
  isHomeButtonClicked:false,
  isDashboardButtonClicked: false,
  isPublishButtonClicked: false,
  isStudyClicked: false
};

export const workspaceManagementSlice = createSlice({
  name: "workSpaceSaveInfo",
  initialState,
  reducers: {
    setIsStudyClicked: (state,action) => {
      state.isStudyClicked = action.payload;
    },
    setIsPublishButtonClicked: (state,action) => {
      state.isPublishButtonClicked = action.payload;
    },
    setIsDashboardButtonClicked: (state,action) => {
      state.isDashboardButtonClicked = action.payload;
    },
    setWorkspaceUsedBy: (state,action) => {
      state.workspaceUsedBy_UUID = action.payload;
    },
    setWorkSpaceChangesDoneBy: (state,action) => {
       state.workspaceChangesDoneBy = action.payload
    }, 
    setProjectIconClick: (state, action) => {
      state.projectIconClick = action.payload;
    },
    setWorkSpaceStatus: (state, action) => {
      state.isWorkSpaceSavedOrNot = action.payload;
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
    setAllVersions: (state, action) => {
      state.allVersions = action.payload;
      const versionRecord = action.payload.find((version) =>
        (version?.version_num === state.majorVersion));
      state.isCurrentVersionPublished = versionRecord?.current_status === CURRENT || versionRecord?.current_status === OUTDATED;
    },
    setMajorVersion: (state, action) => {
      state.majorVersion = action.payload;
    },
    setSelectedDropdownVersion: (state, action) => {
      state.selectedDropDownVersion = action.payload;
    },
    setSelectedDropdownVersionWorkspace: (state, action) => {
      state.selectedDropdownVersionWorkspace = action.payload;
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
    },
    setCopiedNodeCurrentStatus: (state, action) => {
      state.copiedNodeCurrentStatus = action.payload;
    },
    removeDeletedVersion: (state, action) => {
      const filteredList = state.allVersions.filter((versionItem) => versionItem.version_num !== state.majorVersion);
      state.majorVersion = filteredList[0]?.version_num;
      state.isWorkSpaceSavedOrNot = true;
    },
    setHomeButtonClicked: (state, action) => {
      state.homeButtonClicked = action.payload
    },
    setOutdatePopup: (state,action) => {
      state.outdatedPopup = action.payload
    },
    setWorkspaceUpdatedAt: (state,action) => {
      state.workspaceUpdatedAt = action.payload;
    },
    setOutdatedPopupStatus: (state,action) => {
      state.outdatedPopupStatus = action.payload;
    },
    setSavedWorkspace: (state,action) => {
      state.savedWorkspace = action.payload;
    },
    disableAllButtonsInWorkSpace: (state,action) => {
      state.workspaceOutdated = projectStatus.Archived.toUpperCase()
    },
    resetButtons: (state,action) => {
      state.workspaceOutdated = ""
    },
    setonClickDiscardButton: (state,action) => {
      state.discardOnClick = action.payload;
    },
    setonClickSaveDraftButton: (state,action) => {
      state.onSaveDraftClick = action.payload;
    },
    setReleaseNotesAndOutputStatus: (state,action) => {
      state.releaseNotes = action.payload?.release_notes;
      state.outputStatus = action.payload?.output_status;
    },
    setUpdatePullClicked: (state,action) => {
      state.updatePullClicked = action.payload;
    },
    setPublishDialog: (state,action) => {
      state.openPublishDialog = action.payload;
    },
    integratorStatus:(state,action) =>{
      state.integratorStatusNode = action.payload;
    },
    onHomeClicked:(state,action)=>{
      state.isHomeButtonClicked = action.payload
    }
  },
});

export const {
  isStudyClicked,
  setIsStudyClicked,
  setIsPublishButtonClicked,
  isPublishButtonClicked,
  isDashboardButtonClicked,
  setIsDashboardButtonClicked,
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
  setAllVersions,
  setMajorVersion,
  setSelectedDropdownVersion,
  setShowVersionPopup,
  getInitialEdges,
  discardDraftFunction,
  deleteEdgesFunction,
  createEdgesFunction,
  handleEdgesOnEdit,
  setIsPublished,
  setIntegratorResourceData,
  displayFormulaIcon,
  setOverideFlag,
  setVersionClick,
  setVersionClose,
  handleSaveFunc,
  setStudyStatus,
  saveEdgesInStorage,
  getEdgesFromStorage,
  setCopiedNodeCurrentStatus,
  removeDeletedVersion,
  setHomeButtonClicked,
  setOutdatePopup,
  setWorkspaceUpdatedAt,
  setOutdatedPopupStatus,
  setSavedWorkspace,
  disableAllButtonsInWorkSpace,
  resetButtons,
  setonClickDiscardButton,
  setonClickSaveDraftButton,
  setWorkspaceUsedBy,
  setWorkSpaceChangesDoneBy,
  setReleaseNotesAndOutputStatus,
  setUpdatePullClicked,
  setPublishDialog,
  integratorStatus,
  setSelectedDropdownVersionWorkspace,
  onHomeClicked
} = workspaceManagementSlice.actions;

export default workspaceManagementSlice.reducer;

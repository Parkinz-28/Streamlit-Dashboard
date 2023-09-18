import { createSlice } from "@reduxjs/toolkit";
import PropTypes from "prop-types";
import { initialStatePropTypes } from './initialState.proptypes';

const initialState = {
  selectedProject: null,
  selectedStudy: null,
  stages: [],
  selectedVersion: null,
  workspaceId: null, //NOTE: Prefer use this instead from oldslice
  getNextNodeId:"",
  isCanvasDirty: true,
  canvas: {
    workSpace: {
      Nodes: [],
      Edges: [],
      stageName: null,
      study_id: null,
      workspaceId: null,
      viewport: {},
      nextNodeId: 1,
    },
    selectedTextNode: null,
    selectedNode: null || {
      nodeDetails: null,
      Input: {
        IsInputDirty: false,
        Input_jsonb: null,
      },
      Output: null,
      InputMetadata: null,
      taskNodeStatus: ""
    },
    textNode: {
      fontSize: "",
      textValue: "",
    }
  },
  copiedNodeId: null,
  copiedTextId: null,
  initialClickedData : {
    isDrawerClicked: false,
    isTextLabelClicked: false,
    isStageClicked: false,
    isNodeClicked: false,
    isStudyClicked: false,
    isNodeRightClicked: false,
    isIntregtorClick: false,
    isAggregatorPanel: false,
  }
};

PropTypes.checkPropTypes(
  initialStatePropTypes,
  initialState,
  "prop",
  "initialState"
);

export const workspaceSlice = createSlice({
  name: "workspaceStore",
  initialState,
  reducers: {
    makeCanvasDirty: (state, action) => {
      state.isCanvasDirty = action.payload;
    },
    loadStages: (state, action) => {
      state.stages = action.payload;
    },
    loadProjectDetails: (state, action) => {
      const { projectId, groupName, studyName, projectName, studies } =
        action.payload;
      state.selectedProject = {
        projectId,
        groupName,
        studyName,
        projectName,
        studies,
      };
    },
    workSpaceDataReceived: (state, action) => {
      console.log(action.payload);
    },
    clearWorkSpace: (state) => {
      return {
        ...initialState,
      };
    },
    setWorkSpaceData: (state, action) => {
      const {
        Nodes,
        Edges,
        stageName,
        study_id,
        viewport,
        workspaceId,
        nextNodeId,
      } = action.payload;
      state.canvas.workSpace = {
        Nodes,
        Edges,
        stageName,
        study_id,
        viewport,
        workspaceId,
        nextNodeId,
      };
    },
    setSelectedStudy: (state, action) => {
      state.selectedStudy = action.payload;
    },
    setSelectedNodeDetails: (state, action) => {
      state.canvas.selectedNode.nodeDetails = action.payload;
    },
    setInputDetails: (state,action) => {
      state.canvas.selectedNode.Input.Input_jsonb = action.payload;
    },
    setOutputDetails: (state,action) => {
      state.canvas.selectedNode.Output = action.payload;
    },
    setInputMetaDataDetails: (state,action) => {
      state.canvas.selectedNode.InputMetadata = action.payload;
    },
    setNextNodeId: (state, action) => {
      state.getNextNodeId = action.payload;
    },
    setTaskNodeStatus: (state, action) => {
      state.taskNodeStatus = action.payload;
    },
    setNodeText: (state, action) => {
      state.canvas.textValue = action.payload;
    }
  },
});

export const {
  makeCanvasDirty,
  loadStages,
  loadProjectDetails,
  workSpaceDataReceived,
  clearWorkSpace,
  setWorkSpaceData,
  setSelectedStudy,
  setSelectedNodeDetails,
  setInputDetails,
  setOutputDetails,
  setNextNodeId,
  setTaskNodeStatus,
  setNodeText,
  setInputMetaDataDetails
} = workspaceSlice.actions;

export default workspaceSlice.reducer;

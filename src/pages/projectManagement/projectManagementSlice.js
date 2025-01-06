import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  filterStatus: "",
  isMemberDialogDirty: false,
  assignedToYouProjectsData: "",
  visibilityTempData: [],
  pinnedProjects: {}
};

export const projectManagementSlice = createSlice({
  name: "projectDetailsSaveInfo",
  initialState,
  reducers: {
    setVisibilityTempData: (state,action) => {
      state.visibilityTempData = action.payload;
    },
    setAssignedToYouProjectsData: (state,action) => {
      state.assignedToYouProjectsData = action.payload;
    },
    setFilterStatus: (state,action) => {
      state.filterStatus = action.payload;
    },
    setIsMemberDialogDirty: (state, action) => {
      state.isMemberDialogDirty = action.payload
    },
    setPinnedProjects: (state, action) => {
      state.pinnedProjects = {};
      action.payload?.forEach((project) => {
        state.pinnedProjects[project.project_id] = project;
      });
    },

    toggleProjectPinned: (state, action) => {
      const project = action.payload.project;
      if (action.payload.pin) {
        state.pinnedProjects[project.project_id] = project;
      }
      else {
        delete state.pinnedProjects[project.project_id];
      }
    }
  }
});

export const {
  visibilityTempData,
  setVisibilityTempData,
  assignedToYouProjectsData,
  setAssignedToYouProjectsData,
  filterStatus,
  setFilterStatus,
  setIsMemberDialogDirty,
  pinnedProjects,
  setPinnedProjects,
  toggleProjectPinned
 } = projectManagementSlice.actions;

export default projectManagementSlice.reducer;

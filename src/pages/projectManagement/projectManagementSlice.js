import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  filterStatus: "",
  isMemberDialogDirty: false,
  assignedToYouProjectsData: "",
  pinnedProjectsData: null,
  visibilityTempData: [],
};

export const projectManagementSlice = createSlice({
  name: "projectDetailsSaveInfo",
  initialState,
  reducers: {
    setVisibilityTempData: (state,action) => {
      state.visibilityTempData = action.payload;
    },
    setPinnedProjectsData: (state,action) => {
      state.pinnedProjectsData = action.payload;
    },
    setAssignedToYouProjectsData: (state,action) => {
      state.assignedToYouProjectsData = action.payload;
    },
    setFilterStatus: (state,action) => {
      state.filterStatus = action.payload;
    },
    setIsMemberDialogDirty: (state, action) => {
      state.isMemberDialogDirty = action.payload
    }
  }
});

export const {
  visibilityTempData,
  setVisibilityTempData,
  setPinnedProjectsData,
  pinnedProjectsData,
  assignedToYouProjectsData,
  setAssignedToYouProjectsData,
  filterStatus,
  setFilterStatus,
  setIsMemberDialogDirty
 } = projectManagementSlice.actions;

export default projectManagementSlice.reducer;

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  filterStatus: "",
  isMemberDialogDirty: false,
  assignedToYouProjectsData: "",
};

export const projectManagementSlice = createSlice({
  name: "projectDetailsSaveInfo",
  initialState,
  reducers: {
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
  assignedToYouProjectsData,
  setAssignedToYouProjectsData,
  filterStatus,
  setFilterStatus,
  setIsMemberDialogDirty
 } = projectManagementSlice.actions;

export default projectManagementSlice.reducer;

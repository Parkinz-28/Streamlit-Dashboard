import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    filterStatus: "",
    isMemberDialogDirty: false
};

export const projectManagementSlice = createSlice({
  name: "projectDetailsSaveInfo",
  initialState,
  reducers: {
    setFilterStatus: (state,action) => {
      state.filterStatus = action.payload;
    },
    setIsMemberDialogDirty: (state, action) => {
      state.isMemberDialogDirty = action.payload
    }
  }
});

export const {
  filterStatus,
  setFilterStatus,
  setIsMemberDialogDirty
 } = projectManagementSlice.actions;

export default projectManagementSlice.reducer;

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    filterStatus: "",
};

export const projectManagementSlice = createSlice({
  name: "projectDetailsSaveInfo",
  initialState,
  reducers: {
    setFilterStatus: (state,action) => {
      state.filterStatus = action.payload;
    }
  }
});

export const {
  filterStatus,
  setFilterStatus,
 } = projectManagementSlice.actions;

export default projectManagementSlice.reducer;

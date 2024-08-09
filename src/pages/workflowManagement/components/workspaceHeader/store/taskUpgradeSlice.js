import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    openTaskUpgradeDialog : false,
};

export const taskUpgradeSlice = createSlice({
    name: "taskUpgradeStore",
    initialState,
    reducers: {
        setOpenTaskUpgradeDialog:(state, action)=>{
            state.openTaskUpgradeDialog = action.payload;
        }
    }
});

export const {
    setOpenTaskUpgradeDialog
  } = taskUpgradeSlice.actions;
  
  export default taskUpgradeSlice.reducer;

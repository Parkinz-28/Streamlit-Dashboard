
import { createSlice } from "@reduxjs/toolkit";
import { SUCCESS } from "core/constants";
const initialState = {
  open : false,
  message : '',
  variant: SUCCESS
};

export const snackBarSlice = createSlice({
  name: "snackBarStore",
  initialState,
  reducers: {
    displaySnackBar: (state, action) => {
      state.open = action.payload.open;
      state.message = action.payload.message;
      state.variant = action.payload.variant;
    },
    closeSnackBar: (state) => {
        state.open = false;
        state.message = '';
    }
  },
});

export const {
    displaySnackBar,
    closeSnackBar
} = snackBarSlice.actions;

export default snackBarSlice.reducer;

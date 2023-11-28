
import { createSlice } from "@reduxjs/toolkit";
import { SUCCESS } from "@core/constants";
const initialState = {
  message : '',
  variant: SUCCESS
};

export const snackBarSlice = createSlice({
  name: "snackBarStore",
  initialState,
  reducers: {
    displaySnackBar: (state, action) => {
      state.message = action.payload.message;
      state.variant = action?.payload?.variant || SUCCESS;
    },
    resetMessage: (state) => {
        state.message = '';
    }
  },
});

export const {
    displaySnackBar,
    resetMessage
} = snackBarSlice.actions;

export default snackBarSlice.reducer;

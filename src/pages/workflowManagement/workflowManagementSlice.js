import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    value: 0,
  }

  export const workflowManagementSlice = createSlice({
    name: 'workflowManagement',
    initialState,
    reducers: {
      increment: (state, action) => {
        state.value = action.payload
      },
      decrement: (state, action) => {
        state.value = action.payload
      }
    },
  });
  
  export const { increment, decrement } = workflowManagementSlice.actions
  
  export default workflowManagementSlice.reducer
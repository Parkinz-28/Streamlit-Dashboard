import { configureStore } from '@reduxjs/toolkit'
import workflowManagementReducer from '../pages/workflowManagement/workflowManagementSlice';


export const store = configureStore({
  reducer: {
    workflowManagement: workflowManagementReducer
  },
})
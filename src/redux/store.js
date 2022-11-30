import { configureStore } from '@reduxjs/toolkit'
import workflowManagementReducer from '../pages/workflowManagement/workflowManagementSlice';
import appReducer from "../app/appSlice";


export const store = configureStore({
  reducer: {
    workflowManagement: workflowManagementReducer,
    appPrivileges: appReducer
  },
})
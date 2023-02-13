import { configureStore } from '@reduxjs/toolkit'
import appReducer from "../app/appSlice";
import workSpaceSaveInfoReducer from "../pages/workflowManagement/useWorkspaceManagementSlice";
export const store = configureStore({
  reducer: {
    appPrivileges: appReducer,
    workSpaceSaveInfo: workSpaceSaveInfoReducer
  },
})
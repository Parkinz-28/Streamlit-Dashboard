import { configureStore } from '@reduxjs/toolkit'
import appReducer from "../app/appSlice";
import workspaceProjectNameReducer from "../pages/workflowManagement/useWorkspaceManagementSlice";

export const store = configureStore({
  reducer: {
    appPrivileges: appReducer,
    workspaceProjectName: workspaceProjectNameReducer
  },
})
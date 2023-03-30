import { configureStore } from '@reduxjs/toolkit'
import appReducer from "../app/appSlice";
import workSpaceSaveInfoReducer from "../pages/workflowManagement/useWorkspaceManagementSlice";
export const store = configureStore({
  reducer: {
    appPrivileges: appReducer,
    workSpaceSaveInfo: workSpaceSaveInfoReducer
  },
  //FOR REMOVING THE ERROR FROM THE CONSOLE FOR CHECKING serializableCheck
  middleware: getDefaultMiddleware =>
  getDefaultMiddleware({
    serializableCheck: false,
  }),
})
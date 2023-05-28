import { configureStore } from '@reduxjs/toolkit'
import appReducer from "../app/appSlice";
import workSpaceSaveInfoReducer from "../pages/workflowManagement/useWorkspaceManagementSlice";
import formulasReducer from "pages/workflowManagement/components/formulasDialog/store/formulasSlice";
export const store = configureStore({
  reducer: {
    appPrivileges: appReducer,
    workSpaceSaveInfo: workSpaceSaveInfoReducer,
    formulasStore: formulasReducer
  },
  //FOR REMOVING THE ERROR FROM THE CONSOLE FOR CHECKING serializableCheck
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
})
import { configureStore } from "@reduxjs/toolkit";
import appReducer from "app/appSlice";
import workSpaceSaveInfoReducer from "pages/workflowManagement/useWorkspaceManagementSlice";
import formulasReducer from "pages/workflowManagement/components/formulasDialog/store/formulasSlice";
import arresterTableReducer from "pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import snackBarReducer from "components/snackBar/store/snackBarSlice";
import predefinedTemplatesReducer from "components/predefinedTemplates/store/predefinedTemplatesSlice";

export const store = configureStore({
  reducer: {
    appPrivileges: appReducer,
    workSpaceSaveInfo: workSpaceSaveInfoReducer,
    formulasStore: formulasReducer,
    arresterTableStore: arresterTableReducer,
    snackBarStore: snackBarReducer,
    predefinedTemplatesStore: predefinedTemplatesReducer
  },
  //FOR REMOVING THE ERROR FROM THE CONSOLE FOR CHECKING serializableCheck
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

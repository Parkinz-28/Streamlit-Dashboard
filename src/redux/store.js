import { configureStore } from "@reduxjs/toolkit";
import appReducer from "@app/appSlice";
import projectDetailsSaveInfoReducer from "@pages/projectManagement/projectManagementSlice";
import workSpaceSaveInfoReducer from "@pages/workflowManagement/workspaceManagementSlice";
import formulasReducer from "@pages/workflowManagement/components/formulasDialog/store/formulasSlice";
import workspaceReducer from "@pages/workflowManagement/components/store/workspaceSlice";
import arresterTableReducer from "@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import snackBarReducer from "@components/snackBar/store/snackBarSlice";
import confirmationReducer from "@components/confirmationDialog/store/confirmationSlice";
import autoBindReducer from "@components/dataModel/autoBind/store/autoBindSlice";
import predefinedTemplatesReducer from "@components/predefinedTemplates/store/predefinedTemplatesSlice";
import gatorReducer from "@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice";
import taskUpgradeReducer from "@pages/workflowManagement/components/workspaceHeader/store/taskUpgradeSlice";
import requestToJoinReducer from "@pages/projectDashboard/dialog/RequestToJoin/store/requestToJoinSlice";
import projectHistoryReducer from "@components/HistoryDialog/store/projectHistorySlice";
import controlPanelReducer from "@pages/workflowManagement/components/computingTaskControlPanel/store/controlPanelSlice";

export const store = configureStore({
  reducer: {
    appPrivileges: appReducer,
    projectDetailsSaveInfo : projectDetailsSaveInfoReducer,
    workSpaceSaveInfo: workSpaceSaveInfoReducer,
    formulasStore: formulasReducer,
    arresterTableStore: arresterTableReducer,
    workspaceStore: workspaceReducer,
    snackBarStore: snackBarReducer,
    confirmationStore: confirmationReducer,
    predefinedTemplatesStore: predefinedTemplatesReducer,
    gatorStore: gatorReducer,
    autoBindStore: autoBindReducer,
    taskUpgradeStore : taskUpgradeReducer,
    requestToJoinStore: requestToJoinReducer,
    projectHistoryStore: projectHistoryReducer,
    controlPanelStore: controlPanelReducer
  },
  //FOR REMOVING THE ERROR FROM THE CONSOLE FOR CHECKING serializableCheck
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

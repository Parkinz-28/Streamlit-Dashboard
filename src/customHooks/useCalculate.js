import { formatInputMetaData } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { clearInputFlatJson } from "@core/utilities/clearInput";
import React from "react";
import { getMaxRowsAndColumns } from "@core/utilities/vectorValidation";
import { useDispatch, useSelector } from "react-redux";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { postQueueExecutionRequest } from "@core/services/executionService/queueExecutionRequest";
import {
  setControlPanelDirty,
  updateNodeStatusObject,
} from "@pages/workflowManagement/components/store/workspaceSlice";
import { setWorkspaceUpdatedAt } from "@pages/workflowManagement/workspaceManagementSlice";
import { useMsal } from "@azure/msal-react";
import { taskExecutionStatus } from "@core/enums";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { useTranslation } from "react-i18next";

function useCalculate() {
  const dispatch = useDispatch();
  const { instance } = useMsal();
  const { t } = useTranslation();
  const { displayErrorSnackBar } = useSnackBarService();

  const inputMetaDataDetails = useSelector((store) => store.workspaceStore.canvas.selectedNode?.InputMetadata);
  const initValues = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.initInputValues);
  const inputJsonb = useSelector((state) =>state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const currentWorkSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);
  const updatedAt = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workspaceUpdatedAt);
  const taskInstanceId = useSelector((state) => state?.workspaceStore?.canvas?.selectedNode?.nodeDetails?.id)

  const setCalculateFailedState = () => {
    displayErrorSnackBar(t("SnackBar.FailedToCalculate"))
    dispatch(updateNodeStatusObject({ id: taskInstanceId, status: taskExecutionStatus.FailedToInitiate }))
  }

  const onCalculate = () => {
    let inputMetaData = formatInputMetaData(
      JSON.parse(JSON.stringify(inputMetaDataDetails))
    );
    let clearInput = clearInputFlatJson(
      JSON.parse(JSON.stringify(initValues)),
      JSON.parse(JSON.stringify(inputJsonb)),
      JSON.parse(JSON.stringify(inputMetaData))
    );
    const vectorMaxValues = getMaxRowsAndColumns();
    const payload = {
      workspaceId: currentWorkSpaceId,
      taskInstanceId: taskInstanceId,
      executionInputJson: clearInput?.clearedInput,
      InputMetadata: { ...clearInput?.metaData, vectorMaxValues },
      ClientUpdatedAt: updatedAt,
    };
    dispatch(updateNodeStatusObject({ id: taskInstanceId, status: taskExecutionStatus.Initiated }))
    getToken(instance, utilityServiceApiRequest)
      .then((data) => {
        const token = data?.accessToken;
        postQueueExecutionRequest(token, payload)
          .then((res) => {
            dispatch(setWorkspaceUpdatedAt(res?.data?.updatedAt));
            dispatch(updateNodeStatusObject({ id: taskInstanceId, status: taskExecutionStatus.Queued }))
          })
          .catch((error) => {
            setCalculateFailedState();
          });
      })
      .catch((error) => {
        setCalculateFailedState();
      });
    dispatch(setControlPanelDirty(false));
  };

  return {
    onCalculate,
  };
}

export default useCalculate;

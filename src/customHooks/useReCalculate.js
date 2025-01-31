import { useMutation } from "@apollo/client";
import { useMsal } from "@azure/msal-react";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { getToken } from "@core/services/authService/authService";
import { SAVE_DRAFT_NEW_CALCULATION } from "@core/services/dataService/workSpace/mutations";
import { formulaEvaluationWrapperRequest } from "@core/services/executionService/formulaEvaluationRequest";
import useSnackBarService from "@core/utilities/useSnackBarService";
import {
  initiateCalculation,
  setPossibleSources,
} from "@pages/workflowManagement/components/store/workspaceSlice";
import { useDispatch, useSelector } from "react-redux";
import useDataProcessing from "./useDataProcessing";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

function useReCalculate(updatedAt) {
  const { instance } = useMsal();
  const { displayErrorSnackBar } = useSnackBarService();
  const { handlePanelResponseData } = useDataProcessing();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [, setSearchParams] = useSearchParams();

  const currentWorkSpaceId = useSelector((state) => state.workSpaceSaveInfo.workSpaceId);
  const taskInstanceId = useSelector((state) => state?.workspaceStore?.canvas?.selectedNode?.nodeDetails?.id);

  const [newCalculation] = useMutation(SAVE_DRAFT_NEW_CALCULATION, {
    variables: {
      workspace_id: currentWorkSpaceId,
      task_instance_id: taskInstanceId,
      client_updated_at: updatedAt,
    },
    onCompleted: (data) => {
      if (data?.fn_new_calculation[0]?.is_outdated) {
        displayErrorSnackBar(t("SnackBar.failedNewCalculateMessage"));
      } else {
        triggerCalculation(data)
      }
    },
  });

  const triggerCalculation = async (data) => {
    try {
      await handlePanelResponseData(data, null);
      dispatch(setPossibleSources(data?.possible_sources));
      dispatch(initiateCalculation({ aliasError: false, triggerCalculate: true, setSearchParams: setSearchParams }));
    } catch (err) {}
  }
  
  const initiateRecalculation = () => {
    getToken(instance, utilityServiceApiRequest).then((data) => {
      const token = data?.accessToken;
      const payload = {
        workspaceId: parseInt(currentWorkSpaceId),
        taskInstanceId: parseInt(taskInstanceId),
      };
      formulaEvaluationWrapperRequest(token, payload);
    });
    newCalculation();
  };

  return {
    initiateRecalculation,
  };
}

export default useReCalculate;

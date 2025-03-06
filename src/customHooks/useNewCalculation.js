
import { useMsal } from "@azure/msal-react";
import useSnackBarService from "@core/utilities/useSnackBarService";
import useDataProcessing from "./useDataProcessing";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { formulaEvaluationWrapperRequest, postFormulaEvaluationRequest } from "@core/services/executionService/formulaEvaluationRequest";
import { consolidateAliasData, consolidateExpressionData, consolidateVariableData } from "@core/utilities/misc";
import { useMutation } from "@apollo/client";
import { SAVE_DRAFT_NEW_CALCULATION } from "@core/services/dataService/workSpace/mutations";
import { setWorkspaceUpdatedAt } from "@pages/workflowManagement/workspaceManagementSlice";

function useNewCalculation() {
  const { instance } = useMsal();
  const { displayErrorSnackBar } = useSnackBarService();
  const { handlePanelResponseData } = useDataProcessing();
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const currentWorkSpaceId = useSelector((state) => state.workSpaceSaveInfo.workSpaceId);
  const taskInstanceId = useSelector((state) => state?.workspaceStore?.canvas?.selectedNode?.nodeDetails?.id);
  const updatedAt = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workspaceUpdatedAt);

  const [newCalculation] = useMutation(SAVE_DRAFT_NEW_CALCULATION, {
    variables: {
      workspace_id: currentWorkSpaceId,
      task_instance_id: taskInstanceId,
      client_updated_at: updatedAt,
    },
  });

  const doesInstanceDataHaveFormulas = (data) => {
    const metaData = data?.fn_new_calculation?.[0]?.in_metadata;
    return Object.keys(consolidateExpressionData(metaData?.formulas || {})).length > 0;
  }

  const processFormulaValues = async (token, data) => {
    try {
      const metaData = data?.fn_new_calculation?.[0]?.in_metadata;

      const response = await postFormulaEvaluationRequest(token, {
        alias: consolidateAliasData(metaData?.aliases || {}),
        variables: consolidateVariableData(metaData?.formulas?.variables || []),
        expression: consolidateExpressionData(metaData?.formulas || {}),
      });

      if (!response.data.success) { 
        throw new Error(response.data); 
      }

      for (let exp of response.data.success) {
        const updatePath = data.fn_new_calculation[0].in_metadata.formulas[exp.expression];
        updatePath.value = exp.value ?? "null";
        updatePath.errors = exp.error;
      }

    } catch (err) {
      throw new Error(err);
    }
  }
  
  const initiateNewCalculation = async () => {
    try {
      const newCalculationResponse = await newCalculation();

      // if it's outdate throw an error and don't proceed
      if (newCalculationResponse?.data?.fn_new_calculation[0]?.is_outdated) {
        throw new Error('Outdated');
      }

      // if it's not a task that has formulas, the formula evaluation calls don't need to happen
      // and we can directly send the data to be processed and added to the redux store
      // and then return, so that the consuming parent can proceed
      if (!doesInstanceDataHaveFormulas(newCalculationResponse.data)) {
        return handlePanelResponseData(newCalculationResponse.data, null);
      }

      // get the token for the necessary utility service API calls
      const token = (await getToken(instance, utilityServiceApiRequest)).accessToken;

      // first we call the evaluation wrapper so that backend can update the formula values in the metadata in backend
      await formulaEvaluationWrapperRequest(token, {
        workspaceId: parseInt(currentWorkSpaceId),
        taskInstanceId: parseInt(taskInstanceId),
      });

      // then we process the formula values
      await processFormulaValues(token, newCalculationResponse.data);

      // then we send the data to be processed and added to the redux store
      handlePanelResponseData(newCalculationResponse.data, null);
      dispatch(setWorkspaceUpdatedAt(newCalculationResponse.data?.fn_new_calculation[0]?.updated_at));

    } catch (error) {
      if (error.message) {
        displayErrorSnackBar(error.message);
      } else {
        displayErrorSnackBar(t("SnackBar.failedNewCalculateMessage"));
      }      
      throw new Error(error);
    }
  };

  return {
    initiateNewCalculation,
  };
  
}

export default useNewCalculation;
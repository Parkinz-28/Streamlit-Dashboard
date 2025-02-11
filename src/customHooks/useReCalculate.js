import { useMutation } from "@apollo/client";
import { useMsal } from "@azure/msal-react";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { getToken } from "@core/services/authService/authService";
import { SAVE_DRAFT_NEW_CALCULATION } from "@core/services/dataService/workSpace/mutations";
import { formulaEvaluationWrapperRequest, postFormulaEvaluationRequest } from "@core/services/executionService/formulaEvaluationRequest";
import useSnackBarService from "@core/utilities/useSnackBarService";
import {
  initiateCalculation,
  setPossibleSources,
} from "@pages/workflowManagement/components/store/workspaceSlice";
import { useDispatch, useSelector } from "react-redux";
import useDataProcessing from "./useDataProcessing";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { consolidateAliasData, consolidateExpressionData, consolidateVariableData } from "@core/utilities/misc";

function useReCalculate(updatedAt) {
  const { instance } = useMsal();
  const { displayErrorSnackBar } = useSnackBarService();
  const { handlePanelResponseData } = useDataProcessing();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [, setSearchParams] = useSearchParams();

  const currentWorkSpaceId = useSelector((state) => state.workSpaceSaveInfo.workSpaceId);
  const taskInstanceId = useSelector((state) => state?.workspaceStore?.canvas?.selectedNode?.nodeDetails?.id);
  const isFormulaBindingNode = useSelector((state) => state?.workspaceStore?.canvas?.selectedNode?.nodeDetails?.data?.additional_configuration?.isFormulasRequired ?? false);

  const getAccessToken = async () => {
    try {
      let utilityRes = await getToken(instance, utilityServiceApiRequest);
      return utilityRes?.accessToken || false;
    } catch (err) {
      return false;
    }
  };

  const postFormulaWrapperRequest = async (token, payload) => {
    try {
      await formulaEvaluationWrapperRequest(token, payload);
      return true;
    } catch (err) {
      return false;
    }
  };

  const postFormulaRequest = async (token, payload) => {
    try {
      let response = await postFormulaEvaluationRequest(token, payload);
      return response?.data?.success || false;
    } catch (err) {
      return false;
    }
  };

  const processFormulaValues = async (alias, variables, expression, data) => {
    try {
      const token = await getAccessToken();
      if (!token) return;
      const payload = {
        alias: alias,
        variables: variables,
        expression: expression,
      }
      const processFormulasRequest = await postFormulaRequest(token, payload);
      if(!processFormulasRequest) return;
      for(let exp of processFormulasRequest) {
        let updatePath = data.fn_new_calculation[0].in_metadata.formulas[exp.expression];
        updatePath.value = exp.value ?? "null";
        updatePath.errors = exp.error
      }
      triggerCalculation(data);
    } catch (err) {
      return
    }
  }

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
        const metaData = data?.fn_new_calculation?.[0]?.in_metadata;
        const aliases = consolidateAliasData(metaData?.aliases || {});
        const variablesData = consolidateVariableData(metaData?.formulas?.variables || []);
        const expressionData = consolidateExpressionData(metaData?.formulas || {});
        if(Object.keys(expressionData).length === 0) {
          triggerCalculation(data);
          return;
        }
        processFormulaValues(aliases, variablesData, expressionData, data);
      }
    },
  });

  const triggerCalculation = async (data) => {
    try {
      await handlePanelResponseData(data, null);
      dispatch(setPossibleSources(data?.possible_sources));
      dispatch(initiateCalculation({ aliasError: false, triggerCalculate: true, setSearchParams: setSearchParams }));
    } catch (err) {}
  };

  const initiateRecalculation = async () => {
    if (!isFormulaBindingNode) {
      newCalculation();
      return;
    }
    try {
      const token = await getAccessToken();
      if (!token) return;
      const payload = {
        workspaceId: parseInt(currentWorkSpaceId),
        taskInstanceId: parseInt(taskInstanceId),
      };
      const formulaWrapperRequest = await postFormulaWrapperRequest(token, payload);
      if (!formulaWrapperRequest) return;
      newCalculation();
    } catch (err) {
      return;
    }
  };

  return {
    initiateRecalculation,
  };
}

export default useReCalculate;


import { useEffect, useState, useCallback } from "react";
import { useMsal } from "@azure/msal-react";
import { useTranslation } from 'react-i18next';
import { useMutation } from "@apollo/client";
import { useDispatch, useSelector } from 'react-redux';

import { postQueueExecutionRequest } from "@core/services/executionService/queueExecutionRequest";
import { getToken } from "@core/services/authService/authService";
import { sasApiRequest } from "@core/services/authService/authConfig";
import { taskExecutionStatus } from "@core/enums";
import { EXPORT_TO_CSV, DOWNLOAD_ASSETS, TASK_HISTORY, EXPAND, ID } from "@core/constants";
import { REQUEST_CANCELLATION, SAVE_DRAFT_NEW_CALCULATION } from "@core/services/dataService/workSpace/mutations";
import { formatInputMetaData } from "../../../vectorGenerator/vectorGeneratorUtil";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { resetCalculationTrigger, setNodeExecutionStatus, setControlPanelDirty, callSaveDraft, setOpenHistoryDialogView, setOpenTaskHistoryView } from "@pages/workflowManagement/components/store/workspaceSlice";
import { getMaxRowsAndColumns } from "@core/utilities/vectorValidation";
import { setWorkspaceUpdatedAt } from "@pages/workflowManagement/workspaceManagementSlice";
import { clearInputFlatJson } from "@core/utilities/clearInput";
import { formulaEvaluationWrapperRequest } from "@core/services/executionService/formulaEvaluationRequest";
import { useSearchParams } from 'react-router-dom';

const useCalculateButton = (props) => {
  const { displayErrorSnackBar } = useSnackBarService();
  const [calculating, setCalculating] = useState(false);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [executionStatus, setExecutionStatus] = useState(props?.executionStatus);
  const [isDownloadDialogOpened, setIsDownloadDialogOpened] = useState(false);
  const [selectOption, setSelectOption] = useState("");
  const [isAssetDialogOpened, setIsAssetDialogOpened] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [calculateClicked, setCalculateClicked] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const { instance } = useMsal();
  const { t } = useTranslation();
  const [updateWorkSpace] = useMutation(REQUEST_CANCELLATION);
  const [NewCalculation] = useMutation(SAVE_DRAFT_NEW_CALCULATION);
  const dispatch = useDispatch();

  const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode);
  const shouldTriggerCalculation = useSelector((state) => state.workspaceStore.shouldTriggerCalculation);
  const numberOfFiles = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.numberOfFiles);

  const openTaskHistoryView = useSelector((state) => state.workspaceStore.openTaskHistoryView);
  const openHistoryDialogView = useSelector((state) => state.workspaceStore.openHistoryDialogView);

  const taskInstanceId = searchParams?.get(ID);
  const expandParamLabel = searchParams?.get(EXPAND);

  useEffect(() => {
    if (props?.executionStatus == taskExecutionStatus.Success
      || props?.executionStatus == taskExecutionStatus.Failed || props?.executionStatus == taskExecutionStatus.NotExecuted) {
      setCalculating(false);
    } else if (props?.executionStatus == taskExecutionStatus.Queued
      || props?.executionStatus == taskExecutionStatus.Calculating) {
      setCalculating(true);
    } else {
      setCalculating(false);
    }
    setExecutionStatus(props?.executionStatus);
    dispatch(setNodeExecutionStatus(props?.executionStatus));
    if (props.executionStatus === taskExecutionStatus.Success || props.executionStatus === taskExecutionStatus.Failed) {
      props.setNewCalculateButtonVisible(true);
    } else {
      props.setNewCalculateButtonVisible(false);
    }
  }, [props?.executionStatus]);

  useEffect(() => {
    if (shouldTriggerCalculation) {
      onCalculate();
      dispatch(resetCalculationTrigger());
    }
  }, [shouldTriggerCalculation])

  useEffect(() => {
    if (props.isInputsHasAnyValidationErrors) {
      setCalculateClicked(false);
    }
  },[props.isInputsHasAnyValidationErrors])

  const handleCalculate = () => {
    if (!calculateClicked) {
      setCalculateClicked(true);
    }
    props.setOutputToggle(false);
    if (!props.saveButtonStatus) {
      props.handleSaveClick(props.checkIsValid);
    }
    else {
      props.checkIsValid();
      if (props?.isDirty || props.isAggregatorPanelDirty) {
        if (!props.isInputsHasAnyValidationErrors) {
          dispatch(callSaveDraft());
        } 
      }
    }
    if(props.isInputsHasAnyValidationErrors){
      setCalculateClicked(false);
    }
  }

  const setCalculateFailedState = () => {
    displayErrorSnackBar(t("FailedToCalculate"))
    setCalculating(false);
    setExecutionStatus(taskExecutionStatus.FailedToInitiate);
  }

  const enableInputControlPanel = () => {
    setCalculateClicked(false);
    props.setNewCalculateButtonVisible(false);
    props.setIsLoading(true);
    getToken(instance, sasApiRequest).then((data) => {
      const token = data?.accessToken;
      const payload = {
        "workspaceId": parseInt(workSpaceSliceInfo?.workSpaceId),
        "taskInstanceId": parseInt(taskInstanceId)
      }
      formulaEvaluationWrapperRequest(token, payload)
    });
    NewCalculation({
      variables: {
        "workspace_id": workSpaceSliceInfo?.workSpaceId,
        "task_instance_id": selectedTaskNodeDetails?.nodeDetails?.data?.id,
        "client_updated_at": props.updatedAt
      }
    }, {
      fetchPolicy: 'network-only'
    }).then(res => {
      props.setIsLoading(false);
      if (res?.data?.fn_new_calculation[0]?.is_outdated) {
        displayErrorSnackBar(t("failedNewCalculateMessage"));
      } else {
        props.setUpdatedAt(res?.data?.fn_new_calculation[0]?.updated_at);
        props.handlePanelResponseData(res, null);
      }
    }).catch(error => {
    });
  }

  const onCalculate = useCallback(() => {
    let inputMetaData = formatInputMetaData(JSON.parse(JSON.stringify(selectedTaskNodeDetails?.InputMetadata)));
    let clearInput = clearInputFlatJson(JSON.parse(JSON.stringify(selectedTaskNodeDetails?.Input?.initInputValues)), JSON.parse(JSON.stringify(selectedTaskNodeDetails?.Input?.Input_jsonb)), JSON.parse(JSON.stringify(inputMetaData)));
    const vectorMaxValues = getMaxRowsAndColumns();
    const payload = {
      "workspaceId": workSpaceSliceInfo?.workSpaceId,
      "taskInstanceId": taskInstanceId,
      "executionInputJson": clearInput?.clearedInput,
      "InputMetadata": { ...clearInput?.metaData, vectorMaxValues },
      "ClientUpdatedAt": props.updatedAt
    }
    setCalculating(true);
    props.setShowOutputToggle(false);
    setExecutionStatus(taskExecutionStatus.Initiated);
    dispatch(setNodeExecutionStatus('Initiated'));
    getToken(instance, sasApiRequest).then((data) => {
      const token = data?.accessToken;
      postQueueExecutionRequest(token, payload)
        .then(res => {
          if(clearInput?.edgesRemovalArray?.length){
            getCanvasDetails?.deleteEdgesFunction(clearInput?.edgesRemovalArray);
            props.handleSaveClick()
          }
          props.setUpdatedAt(res?.data?.updatedAt);
          dispatch(setWorkspaceUpdatedAt(res?.data?.updatedAt));
          setExecutionStatus(taskExecutionStatus.Queued);
          dispatch(setNodeExecutionStatus('Queued'));
        }).catch(error => {
          setCalculateFailedState();
        });
    }).catch(error => {
      setCalculateFailedState();
    });
    props.setIsDirty(false);
    dispatch(setControlPanelDirty(false));
  });

  const handleSaveConfirmation = () => {
    props.handleSaveClick(props.checkIsValid);
  }

  const onDownloadClick = (item) => {
    setSelectOption(item.name);
    if (item.name == TASK_HISTORY) {
      setSearchParams({expand: expandParamLabel, id: taskInstanceId, history: "1"})
    }
    if (item.name == EXPORT_TO_CSV) {
      setIsDownloadDialogOpened(true);
    } else if (item.name == DOWNLOAD_ASSETS) {
      setIsAssetDialogOpened(true);
    }
    setIsMenuOpen(false);
  }

  const closeHistoryDialog = () => {
    dispatch(setOpenHistoryDialogView(false));
    dispatch(setOpenTaskHistoryView(false));
    setSearchParams({expand : searchParams.get(EXPAND), id: taskInstanceId})
  }

  const closeDownload = () => {
    setIsDownloadDialogOpened(false);
  }

  const closeAsset = () => {
    setIsAssetDialogOpened(false);
  }

  const handleCancelRunningExecution = () => {
    updateWorkSpace({
      variables: {
        "workspaceid": workSpaceSliceInfo?.workSpaceId,
        "taskinstanceid": taskInstanceId
      },
    }).then(res => {
      if(res.data.fn_request_cancellation[0]?.execution_status){
        setCalculating(false);
        setCalculateClicked(false);
      }
    }).catch(error => {
    });
  };

  return {
    calculateClicked, handleCancelRunningExecution, handleCalculate, calculating, openConfirmationDialog, setConfirmationDialog, handleSaveConfirmation, executionStatus, onDownloadClick, isDownloadDialogOpened, closeDownload, selectOption, setSelectOption, isAssetDialogOpened, setIsAssetDialogOpened, closeAsset, isMenuOpen, setIsMenuOpen, enableInputControlPanel, closeHistoryDialog, openTaskHistoryView, openHistoryDialogView,
    numberOfFiles
  };
};

export default useCalculateButton;
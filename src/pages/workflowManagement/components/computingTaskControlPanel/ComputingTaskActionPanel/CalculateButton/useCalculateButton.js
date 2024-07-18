
import { useEffect, useState, useCallback } from "react";
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useMsal } from "@azure/msal-react";
import { useMutation, useLazyQuery } from "@apollo/client";

import { taskExecutionStatus, projectStatus } from "@core/enums";
import { EXPORT_TO_CSV, DOWNLOAD_ASSETS, TASK_HISTORY, EXPAND, HISTORY, ID } from "@core/constants";
import { clearInputFlatJson } from "@core/utilities/clearInput";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { getMaxRowsAndColumns } from "@core/utilities/vectorValidation";
import { getToken } from "@core/services/authService/authService";
import { postQueueExecutionRequest } from "@core/services/executionService/queueExecutionRequest";
import { REQUEST_CANCELLATION, SAVE_DRAFT_NEW_CALCULATION, TASK_INSTANCE_HISTORY } from "@core/services/dataService/workSpace/mutations";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { resetCalculationTrigger, setNodeExecutionStatus, setControlPanelDirty, callSaveDraft, setOpenHistoryDialogView, setOpenTaskHistoryView } from "@pages/workflowManagement/components/store/workspaceSlice";
import { setWorkspaceUpdatedAt } from "@pages/workflowManagement/workspaceManagementSlice";
import { formulaEvaluationWrapperRequest } from "@core/services/executionService/formulaEvaluationRequest";

import { formatInputMetaData } from "../../../vectorGenerator/vectorGeneratorUtil";
import { GET_LAST_AUDIT_SEEN } from "@core/services/dataService/workSpace/queries";

const useCalculateButton = (props) => {
  const { instance } = useMsal();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { displayErrorSnackBar } = useSnackBarService();
  const [searchParams, setSearchParams] = useSearchParams();
  const [taskHistory] = useMutation(TASK_INSTANCE_HISTORY);
  const [updateWorkSpace] = useMutation(REQUEST_CANCELLATION);
  const [NewCalculation] = useMutation(SAVE_DRAFT_NEW_CALCULATION);
  const [GetLastAuditSeen] = useLazyQuery(GET_LAST_AUDIT_SEEN, { fetchPolicy: 'no-cache' });
  
  const [calculating, setCalculating] = useState(false);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [executionStatus, setExecutionStatus] = useState(props?.executionStatus);
  const [isDownloadDialogOpened, setIsDownloadDialogOpened] = useState(false);
  const [selectOption, setSelectOption] = useState("");
  const [isAssetDialogOpened, setIsAssetDialogOpened] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [calculateClicked, setCalculateClicked] = useState(false);
  const [taskData, setTaskData] = useState();
  const [taskResponse, setTaskResponse] = useState();
  const [taskInitialData, setTaskInitialData] = useState();
  const [taskLastSeen, setTaskLastSeen] = useState();
 

  const deleteEdgesFunction = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo?.deleteEdgesFunction);
  const updatedAt = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workspaceUpdatedAt);
  const workspaceOutdated = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workspaceOutdated);
  const currentWorkSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);
  const saveButton = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.isWorkSpaceSavedOrNot);

  const initValues = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.initInputValues);
  const inputJsonb = useSelector((state) =>state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const numberOfFiles = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input?.numberOfFiles);
  const isDirty = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.IsInputDirty);
  const isInputsHasAnyValidationErrors = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.isInputsHasAnyValidationErrors);
  const inputMetaDataDetails = useSelector((store) => store.workspaceStore.canvas.selectedNode?.InputMetadata);
  
  const {taskId, taskName, studyResourceGroupId} = useSelector((store) => {
    const nodeDetails = store.workspaceStore.canvas.selectedNode.nodeDetails;
    return {
      taskId: nodeDetails?.data?.taskId,
      taskName: nodeDetails?.data?.taskName,
      studyResourceGroupId: nodeDetails?.data?.study_resource_group_id
    };
  });
  
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const shouldTriggerCalculation = useSelector((state) => state.workspaceStore.shouldTriggerCalculation);
  const openTaskHistoryView = useSelector((state) => state.workspaceStore.openTaskHistoryView);
  const openHistoryDialogView = useSelector((state) => state.workspaceStore.openHistoryDialogView);
  const currentProjectStatus = useSelector((state) => state.workspaceStore.selectedProject.projectStatus);
  const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);

  const isArchivedOrPublished = currentProjectStatus === projectStatus.ARCHIVED || workspaceOutdated === projectStatus.ARCHIVED || isPublished;
  const taskInstanceId = searchParams?.get(ID);
  const expandParamLabel = searchParams?.get(EXPAND);
  const historyParamId = searchParams?.get(HISTORY);

  useEffect(() => {
    if (props?.executionStatus == taskExecutionStatus.Queued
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
    if (isInputsHasAnyValidationErrors) {
      setCalculateClicked(false);
    }
  },[isInputsHasAnyValidationErrors])

  const taskInstanceHistory = async() => {
    try { 
      const res = await taskHistory({
      variables: {
        task_instance_id: taskInstanceId,
        workspace_id : currentWorkSpaceId
      },
      fetchPolicy: 'network-only'
    });
      setTaskData(res?.data?.fn_get_task_instance_audit)
    }catch(error){} 
  };
  
  const LastSeenData = async () => {
    try {
      const res = await GetLastAuditSeen({
      variables: {
        workspaceId: currentWorkSpaceId,
        taskInstanceId: taskInstanceId
      },
      fetchPolicy: 'network-only'
    })
      setTaskInitialData(res?.data?.task_instance_audit_seen?.length)
      setTaskLastSeen(res?.data?.task_instance_audit_seen[0].last_audit_id_seen)
    }catch(error){ }
    };

  useEffect(() => {
    const taskResData = async () => {
      if(historyParamId){
        try {
          setTaskResponse(true);
          dispatch(setOpenHistoryDialogView(true));
          dispatch(setOpenTaskHistoryView(true));
          await LastSeenData();
          await taskInstanceHistory();
        }finally{
          setTaskResponse(false);
        }
       } 
    };
    taskResData();
  }, [historyParamId])

  const handleCalculate = () => {
    if (!calculateClicked) {
      setCalculateClicked(true);
    }
    props.setOutputToggle(false);
    if (!saveButton) {
      props.handleSaveClick(props.checkIsValid);
    }
    else {
      props.checkIsValid();
      if (isDirty || isAggregatorPanelDirty) {
        if (!isInputsHasAnyValidationErrors) {
          dispatch(callSaveDraft());
        } 
      }
    }
    if(isInputsHasAnyValidationErrors){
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
    getToken(instance, utilityServiceApiRequest).then((data) => {
      const token = data?.accessToken;
      const payload = {
        "workspaceId": parseInt(currentWorkSpaceId),
        "taskInstanceId": parseInt(taskInstanceId)
      }
      formulaEvaluationWrapperRequest(token, payload)
    });
    NewCalculation({
      variables: {
        "workspace_id": currentWorkSpaceId,
        "task_instance_id": taskInstanceId,
        "client_updated_at": updatedAt
      }
    }, {
      fetchPolicy: 'network-only'
    }).then(res => {
      props.setIsLoading(false);
      if (res?.data?.fn_new_calculation[0]?.is_outdated) {
        displayErrorSnackBar(t("failedNewCalculateMessage"));
      } else {
        dispatch(setWorkspaceUpdatedAt(res?.data?.fn_new_calculation[0]?.updated_at));
        props.handlePanelResponseData(res, null);
      }
    }).catch(error => {
    });
  }

  const onCalculate = useCallback(() => {
    let inputMetaData = formatInputMetaData(JSON.parse(JSON.stringify(inputMetaDataDetails)));
    let clearInput = clearInputFlatJson(JSON.parse(JSON.stringify(initValues)), JSON.parse(JSON.stringify(inputJsonb)), JSON.parse(JSON.stringify(inputMetaData)));
    const vectorMaxValues = getMaxRowsAndColumns();
    const payload = {
      "workspaceId": currentWorkSpaceId,
      "taskInstanceId": taskInstanceId,
      "executionInputJson": clearInput?.clearedInput,
      "InputMetadata": { ...clearInput?.metaData, vectorMaxValues },
      "ClientUpdatedAt": updatedAt
    }
    setCalculating(true);
    props.setShowOutputToggle(false);
    setExecutionStatus(taskExecutionStatus.Initiated);
    dispatch(setNodeExecutionStatus('Initiated'));
    getToken(instance, utilityServiceApiRequest).then((data) => {
      const token = data?.accessToken;
      postQueueExecutionRequest(token, payload)
        .then(res => {
          if(clearInput?.edgesRemovalArray?.length){
            deleteEdgesFunction(clearInput?.edgesRemovalArray);
            props.handleSaveClick()
          }
          dispatch(setWorkspaceUpdatedAt(res?.data?.updatedAt));
          setExecutionStatus(taskExecutionStatus.Queued);
          dispatch(setNodeExecutionStatus('Queued'));
        }).catch(error => {
          setCalculateFailedState();
        });
    }).catch(error => {
      setCalculateFailedState();
    });
    dispatch(setControlPanelDirty(false));
  });

  const handleSaveConfirmation = () => {
    props.handleSaveClick(props.checkIsValid);
  }

  const onDownloadClick = (item) => {
    setSelectOption(item.name);
    if (item.name == TASK_HISTORY) {
      setSearchParams({expand: expandParamLabel, id: taskInstanceId,  history: "1"})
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
    setSearchParams({expand : expandParamLabel, id: taskInstanceId});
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
        "workspaceid": currentWorkSpaceId,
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
    numberOfFiles, taskId, taskName, isArchivedOrPublished, isDirty, studyResourceGroupId, taskData, taskResponse, taskInitialData, taskLastSeen
  };
};

export default useCalculateButton;
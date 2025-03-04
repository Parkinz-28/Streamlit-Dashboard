
import { useEffect, useState } from "react";
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useMutation } from "@apollo/client";
import { taskExecutionStatus } from "@core/enums";
import { EXPORT_TO_CSV, DOWNLOAD_ASSETS, TASK_HISTORY, EXPAND, HISTORY, ID } from "@core/constants";
import { REQUEST_CANCELLATION } from "@core/services/dataService/workSpace/mutations";
import { setOpenTaskHistoryView, setHistoryTitle, openProjectHistoryDialog } from "@components/HistoryDialog/store/projectHistorySlice";
import useCanvasLocked from "@customHooks/useCanvasLocked";
import useNewCalculation from "@customHooks/useNewCalculation";

const useCalculateButton = (props) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const [updateWorkSpace] = useMutation(REQUEST_CANCELLATION);
  const [calculating, setCalculating] = useState(false);
  const [isDownloadDialogOpened, setIsDownloadDialogOpened] = useState(false);
  const [selectOption, setSelectOption] = useState("");
  const [isAssetDialogOpened, setIsAssetDialogOpened] = useState(false);
  const [calculateClicked, setCalculateClicked] = useState(false);
 
  const { isCanvasLocked } = useCanvasLocked();
  const currentWorkSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);
  const numberOfFiles = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input?.numberOfFiles);
  const isInputsHasAnyValidationErrors = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.isInputsHasAnyValidationErrors);
  const taskId = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails?.data?.taskId);
  const taskInstanceId = searchParams?.get(ID);
  const expandParamLabel = searchParams?.get(EXPAND);
  const historyParamId = searchParams?.get(HISTORY);
  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);
  const additionalConfigurationDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration);
  const isArresterTask = useSelector((state) => !!state.workspaceStore.canvas.selectedNode.additional_configuration?.arresterConfiguration);
  const { initiateNewCalculation } = useNewCalculation();

  useEffect(() => {
    if (nodeStatus == taskExecutionStatus.Queued
      || nodeStatus == taskExecutionStatus.Calculating
      || nodeStatus == taskExecutionStatus.Initiated) {
      setCalculating(true);
    } else {
      setCalculating(false);
    }
    if (nodeStatus === taskExecutionStatus.Success || nodeStatus === taskExecutionStatus.Failed) {
      props.setNewCalculateButtonVisible(true);
    } else {
      props.setNewCalculateButtonVisible(false);
    }
  }, [nodeStatus])

  useEffect(() => {
    if (isInputsHasAnyValidationErrors) {
      setCalculateClicked(false);
    }
  },[isInputsHasAnyValidationErrors])
  
  useEffect(() => {
    const taskResData = () => {
      if(historyParamId){
          dispatch(openProjectHistoryDialog(true));
          dispatch(setOpenTaskHistoryView(true));
          dispatch(setHistoryTitle(t("ControlPanel.TaskHistoryLabel")))
       } 
    };
    taskResData();
  }, [historyParamId])

  const handleCalculate = () => {
    if (!calculateClicked) {
      setCalculateClicked(true);
    }
    props.checkIsValid(true);
    if (isInputsHasAnyValidationErrors){
      setCalculateClicked(false);
    }
  }

  const enableInputControlPanel = () => {
    setCalculateClicked(false);
    props.setNewCalculateButtonVisible(false);
    props.setIsLoading(true);
    initiateNewCalculation().then(() => props.setIsLoading(false));
  }

  const onDownloadClick = (item) => {
    setSelectOption(item.name);
    if (item.name == TASK_HISTORY) {
      setSearchParams({expand: expandParamLabel, id: taskInstanceId,  history: "1"});
    }
    if (item.name == EXPORT_TO_CSV) {
      setIsDownloadDialogOpened(true);
    } else if (item.name == DOWNLOAD_ASSETS) {
      setIsAssetDialogOpened(true);
    }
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
    calculateClicked,
    handleCancelRunningExecution,
    handleCalculate,
    calculating,
    onDownloadClick,
    isDownloadDialogOpened,
    closeDownload,
    selectOption,
    isAssetDialogOpened,
    closeAsset,
    enableInputControlPanel,
    numberOfFiles,
    taskId,
    isCanvasLocked,
    isArresterTask,
    additionalConfigurationDetails,
    nodeStatus
  };
};

export default useCalculateButton;
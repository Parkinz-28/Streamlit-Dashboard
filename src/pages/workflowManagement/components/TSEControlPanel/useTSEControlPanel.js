import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { useSearchParams } from 'react-router-dom';
import { createSelector } from "@reduxjs/toolkit";
import { useLazyQuery, useMutation, useSubscription } from "@apollo/client";
import { taskExecutionStatus, projectStatus } from "@core/enums";
import { DEFAULTVECTORTABNAME, MARK_SUCCESS, TSE_TASK_IDS, EXPORT_TABLE_TO_EXCEL, HISTORY, EXPAND, ID } from "@core/constants";
import { DISCARD_DRAFT_CHANGES, MARK_AS_COMPLETED, TASK_INSTANCE_HISTORY } from "@core/services/dataService/workSpace/mutations";
import { GET_TASK_DETAILS, GET_LAST_AUDIT_SEEN } from "@core/services/dataService/workSpace/queries";
import { GET_NODE_STATUS_ID } from "@core/services/dataService/workSpace/subscription.js";
import { cleanInput } from "@core/utilities/clearInput";
import { setPropValue } from "@core/utilities/dataModelUtilities";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { openProjectHistoryDialog, setOpenTaskHistoryView, setTaskData, setTaskResponse, setTaskInitialData, setTaskLastSeen, setHistoryTitle } from "@components/HistoryDialog/store/projectHistorySlice";
import { updateSelectedNodeInputDetails, updateTaskDetails, resetSelectedNode, setNodeExecutionStatus, initiateCalculation, resetCalculationTrigger, callSaveDraft, controlPanelClose, setSelectedNodeDetails} from "@pages/workflowManagement/components/store/workspaceSlice";
import { setWorkSpaceStatus, setonClickDiscardButton, setWorkspaceUpdatedAt } from "@pages/workflowManagement/workspaceManagementSlice";

const useTSETaskControlPanel = (props) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();

  const [displayPanel, setDisplayPanel] = useState(false);
  const [panelToggle, setPanelToggle] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [executionStatus, setExecutionStatus] = useState(taskExecutionStatus.NotStarted);
  const [openTseExportDialog, setOpenTseExportDialog] = useState(false);
  const [versionNum, setVersionNum] = useState(); 
  
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
  const updatedAt = useSelector((store) => store.workSpaceSaveInfo.workspaceUpdatedAt);
  const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
  const workSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);
  const handleSaveFunc = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.handleSaveFunc);
  const propssaveButton = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.isWorkSpaceSavedOrNot);
  const createEdgesFunction = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.createEdgesFunction);
  const discardDraftFunction = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.discardDraftFunction);
  const getNodes = useSelector((workspaceManagementSlice)=> workspaceManagementSlice.workSpaceSaveInfo.reactFlowInstance.getNodes);
  
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const isCanvasLocked = useSelector((store) => store.workspaceStore.isCanvasLocked);
  const currentProjectStatus = useSelector((state) => state.workspaceStore.selectedProject.projectStatus);
  const shouldTriggerCalculation = useSelector((state) => state.workspaceStore.shouldTriggerCalculation);
  const isDirty = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.IsInputDirty);
  const inputJsonb = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const inputMetadata = useSelector((state) => state.workspaceStore.canvas.selectedNode?.InputMetadata);
  const initInputValues = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input.initInputValues);
  const isInputsHasAnyValidationErrors = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.isInputsHasAnyValidationErrors);
  const getNodeDetails = createSelector((state)=> state.workspaceStore.canvas.selectedNode?.nodeDetails,(nodeDetails)=> ({
    label: nodeDetails.data?.label,
    description: nodeDetails.data?.description,
    taskId: nodeDetails.data?.taskId,
    taskName: nodeDetails.data?.taskName,
    copiedFrom: nodeDetails?.data?.copiedFrom,
    nodeExecutionStatus: nodeDetails?.execution_status,
    nodeDetails: nodeDetails
  }));
  const {label, description, taskId, taskName, copiedFrom, nodeExecutionStatus, nodeDetails} = useSelector(getNodeDetails);
  
  const [isEdit, setIsEdit] = useState(nodeExecutionStatus === t("Success"));

  const [taskHistory] = useMutation(TASK_INSTANCE_HISTORY);
  const [markAsCompleted] = useMutation(MARK_AS_COMPLETED);
  const [discardDraftChanges] = useMutation(DISCARD_DRAFT_CHANGES);

  const [GetLastAuditSeen] = useLazyQuery(GET_LAST_AUDIT_SEEN, { fetchPolicy: 'no-cache' });
  const [getTaskDetails, { loading: loadingInOut }] = useLazyQuery(GET_TASK_DETAILS, { fetchPolicy: 'no-cache' });

  const isArchivedOrPublished = currentProjectStatus === projectStatus.Archived.toUpperCase() || workspaceOutdated === projectStatus.Archived.toUpperCase() || isPublished;
  const historyParamId = searchParams?.get(HISTORY);
  const expandParamLabel = searchParams?.get(EXPAND);
  const taskInstanceId = searchParams?.get(ID);

  useEffect(() => {
    getTaskDetailsInOut();
  }, [workSpaceId, taskInstanceId, taskId]);

  useEffect(() => {
    if (nodeDetails) {
      if(!propssaveButton){
        handleSaveFunc();
      }
      setDisplayPanel(true);
    } else {
      setDisplayPanel(false);
    }
  }, [nodeDetails]);

  const LastSeenData = async () => {
    try {
      const res = await GetLastAuditSeen({
      variables: {
        workspaceId: workSpaceId,
        taskInstanceId: taskInstanceId
      },
      fetchPolicy: 'network-only'
    })
      dispatch( setTaskInitialData(res?.data?.task_instance_audit_seen?.length))
      dispatch(setTaskLastSeen(res?.data?.task_instance_audit_seen[0].last_audit_id_seen))
   }catch(error){}
    };

  const taskInstanceHistory = async() => {
    try {
      const res = await taskHistory({
      variables: {
        task_instance_id: taskInstanceId,
        workspace_id : workSpaceId
      },
      fetchPolicy: 'network-only'
    });
      dispatch(setTaskData(res?.data?.fn_get_task_instance_audit))
    }catch(error){} 
  };

  useEffect(() => {
    const taskResData = async () => {
      if(historyParamId && taskInstanceId !==  null){
        try {
          dispatch(setTaskResponse(true))
          dispatch(openProjectHistoryDialog(true)); 
          dispatch(setOpenTaskHistoryView(true));
          dispatch(setHistoryTitle(t("TaskHistoryLabel")))
          await LastSeenData();
          await taskInstanceHistory();
        }catch(error){
        }finally{
          dispatch(setTaskResponse(false))
        }
       } 
    };
    taskResData();
  }, [historyParamId])

  const { data: statusData, loading: statusLoading } = useSubscription(
    GET_NODE_STATUS_ID,
    {
      variables: {
        workspace_id: parseInt(workSpaceId),
        task_instance_id: parseInt(taskInstanceId)
      },
    }
  );

  useEffect(() => {
    if (!statusLoading && statusData && statusData?.task_instance_execution !== undefined && statusData?.task_instance_execution[0]?.task_instance_id === parseInt(taskInstanceId)) {
      setExecutionStatus(statusData?.task_instance_execution[0]?.execution_status);
    }
  }, [statusData, statusLoading]);

  useEffect(() => {
    if (shouldTriggerCalculation) {
      handleTSENodeClickApi(true);
      dispatch(resetCalculationTrigger());
    }
  }, [shouldTriggerCalculation])

  /**
   * Get Task Details for initial and well when status is success
   * 
   */
  const getTaskDetailsInOut = () => {
    dispatch(resetSelectedNode());
    setIsLoading(true);
    getTaskDetails({
      variables: {
        "objects": {
          "workspace_id": workSpaceId,
          "task_instance_id": taskInstanceId,
          "task_id": taskId,
          "copy_from_task_instance_id": copiedFrom
        }
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      handlePanelResponseData(res, null);
      setIsEdit(res?.data?.get_task_instance_data[0]?.current_status === MARK_SUCCESS)
      dispatch(setNodeExecutionStatus(res?.data?.get_task_instance_data[0]?.current_status));
    }).catch((err) => {
      if(err){
        setIsLoading(false);
      }
    });
  }
 
  const handleApiResponse = (res) => {
    handlePanelResponseData(res, null);
    setIsLoading(false);
  }

  const handlePanelResponseData = (res, input) => {
    let responseData = null;
    let isInstanceData = false;
    setVersionNum(res?.data?.get_task_instance_data[0])
    if (res?.data?.get_task_instance_data?.length !== 0 && res?.data?.get_task_instance_data) {
      responseData = res?.data?.get_task_instance_data[0];
      dispatch(updateTaskDetails(JSON.parse(JSON.stringify(res?.data?.get_task_instance_data[0]))));
      isInstanceData = true;
    } else if (!res?.data?.fn_discard_draft && res?.data?.fn_new_calculation && res?.data?.fn_new_calculation?.length !== 0) {
      responseData = res?.data?.fn_new_calculation[0];
      dispatch(updateTaskDetails(JSON.parse(JSON.stringify(res?.data?.fn_new_calculation[0]))));
    } else if (res?.data?.fn_discard_draft && res?.data?.fn_discard_draft?.length !== 0) {
      responseData = res?.data?.fn_discard_draft[0];
      dispatch(updateTaskDetails(JSON.parse(JSON.stringify(res?.data?.fn_discard_draft[0]))));
    }
    if(input != null){
      responseData.in_jsonb = input
    }
    processResponseData(responseData, isInstanceData); 
    setIsLoading(false);
  }

  const processResponseData = (responseData, isInstanceData = false) => {
    const [input, current_status] = [responseData.in_jsonb, responseData?.current_status]
    const isUnintialized = current_status === taskExecutionStatus.Uninitialized || current_status === taskExecutionStatus.NotSaved || current_status === taskExecutionStatus.New || current_status === taskExecutionStatus.CopiedNotSaved;
    const currentTaskId = taskId;
    let defaultValues = null;

    if (isInstanceData && isUnintialized) {
      if (responseData.default_value?.[currentTaskId]) {
        defaultValues = responseData?.default_value[currentTaskId];
      }
      if (defaultValues) {
        Object.entries(defaultValues).forEach(([key, value]) => {
          setPropValue(input, key, value);
        });
      }
    }

    if (
      responseData?.is_vector_validation === true &&
      Object.keys(responseData?.in_metadata?.vectorGeneratorSource?.[DEFAULTVECTORTABNAME] || {})?.length > 0 &&
      responseData?.current_status !== taskExecutionStatus.Success &&
      responseData?.current_status !== taskExecutionStatus.Failed) {
      dispatch(updateSelectedNodeInputDetails({...input}));
    }
    setExecutionStatus(responseData?.current_status);
  }

  /**
   * 
   * @param {*} event 
   * Click event to handle expand collapse the config panel
   */
  const handleExpandPanel = (event) => {
    setPanelToggle(event);
  }

  /**
   * 
   * @param {*} event 
   * Event to display the node information on mouse over
   */
  const handleClickInfoEnter = (event) => {
    setAnchorEl(event.currentTarget);
    setOpen(true);
  };

  /**
   * 
   * @param {*} event 
   * Event to hide the node information on mouse exit
   */
  const handleClickInfoLeave = (event) => {
    setAnchorEl(event.currentTarget);
    setOpen(false);
  };
 
  const handlePanelClose = () => {
    if (isDirty === true && !outdatedPopup) {
      props.handleConfirmationModal();
      setDisplayPanel(true);
    }
    else {
      setDisplayPanel(false);
      setPanelToggle(false);
      setSearchParams({});
      dispatch(controlPanelClose());
      dispatch(setSelectedNodeDetails({}));
    }
  }

  const handleDiscardDraft = () => {
    dispatch(setonClickDiscardButton(true));
    //discard all edges of the target node
    setTimeout(() => {
      setIsLoading(true);
      discardDraftChanges({
        variables: {
          "workspace_id": workSpaceId,
          "task_instance_id": taskInstanceId,
          "client_updated_at": updatedAt
        }
      }).then((res) => {
        if(res?.data?.get_task_instance_data[0]?.is_outdated){
          displayErrorSnackBar(t("failedDiscardDraftMessage"));
        }else{
          discardDraftFunction()
          const aliasesData = res?.data?.get_task_instance_data[0]?.in_metadata?.aliases;
          let allAliasesData = Object.values(aliasesData || {});
          let allSourceNodeIdArray = []
          let allNodes = getNodes()
          let foundNodes = []
          dispatch(setWorkspaceUpdatedAt(res?.data?.get_task_instance_data[0]?.updated_at));
          handlePanelResponseData(res, null);
          allAliasesData?.map((data) => (
            allSourceNodeIdArray?.push(data.sourceNodeId)
          ))
          foundNodes = allNodes?.filter(data => allSourceNodeIdArray.includes(data.id));
          if(foundNodes.length!==0)
            createEdgesFunction(foundNodes)
          dispatch(updateTaskDetails(JSON.parse(JSON.stringify(res.data.get_task_instance_data[0]))));
          setIsLoading(false);
          dispatch(setonClickDiscardButton(false));
          displaySuccessSnackBar(t("DiscardDraftMsg"));
          dispatch(setWorkSpaceStatus(false));
      }
      })
    }, 1000)
  }

  const handleTSENodeClickApi = async (isMarkCompleted)=>{
    if (!propssaveButton && isDirty) {
      handleSaveFunc();
    }else if(propssaveButton && isDirty){
      dispatch(callSaveDraft());
    }
    let cleanedInputData = cleanInput(JSON.parse(JSON.stringify(inputJsonb)), false, inputMetadata?.aliases);
    const inputTSEDataModel = TSE_TASK_IDS.includes(taskId) ? cleanedInputData : null; 
   await markAsCompleted({
      variables:{
        "workspace_id": workSpaceId,
        "task_instance_id": taskInstanceId,
        "inputjsonbui": initInputValues,
        "updated_input_data_model":inputTSEDataModel,
        "input_metadata": inputMetadata || {},
        "mark_complete":isMarkCompleted
      }
    }).then((res)=>{
      setIsEdit(res?.data?.get_task_instance_data[0]?.current_status === t("Success"))
      dispatch(setNodeExecutionStatus(res?.data?.get_task_instance_data[0]?.current_status));
    })
  }

  const handleMarkAsCompleted = async()=>{
    dispatch(initiateCalculation())
  }

  const handleEditClick = async()=>{
    await handleTSENodeClickApi(false);
  }

  const onDownloadClick = (item) => {
    if(item?.name === EXPORT_TABLE_TO_EXCEL){
      setOpenTseExportDialog(true);
    }else{
      dispatch(openProjectHistoryDialog(true));
      setSearchParams({expand: expandParamLabel, id: taskInstanceId, history: "1"})
    }
  }
  
  const closeTseExportDialog = () => {
    setOpenTseExportDialog(false);
  }

  return {
    isViewerRole,
    anchorEl,
    open,
    panelToggle,
    displayPanel,
    handlePanelClose,
    handleExpandPanel,
    handleClickInfoEnter,
    handleClickInfoLeave,
    loadingInOut,
    isLoading,
    handleApiResponse,
    executionStatus,
    handleDiscardDraft,
    handleMarkAsCompleted,
    isEdit,
    handleEditClick,
    onDownloadClick,
    openTseExportDialog,
    setOpenTseExportDialog,
    closeTseExportDialog,
    isInputsHasAnyValidationErrors,
    versionNum,
    searchParams,
    outdatedPopup,
    isCanvasLocked, 
    taskInstanceId,
    taskId,
    label,
    taskName,
    description,
    nodeDetails,
    isArchivedOrPublished,
    handleSaveFunc
  };
};

export default useTSETaskControlPanel;

import { useEffect, useState } from "react";
import { useLazyQuery, useMutation, useSubscription } from "@apollo/client";
import { useSelector, useDispatch } from "react-redux";
import { DISCARD_DRAFT_CHANGES, MARK_AS_COMPLETED, TASK_INSTANCE_HISTORY } from "@core/services/dataService/workSpace/mutations";
import { GET_TASK_DETAILS, GET_LAST_AUDIT_SEEN } from "@core/services/dataService/workSpace/queries";
import { GET_NODE_STATUS_ID } from "@core/services/dataService/workSpace/subscription.js";
import { taskExecutionStatus } from "@core/enums";
import { DEFAULTVECTORTABNAME, MARK_SUCCESS, TSE_TASK_IDS, EXPORT_TABLE_TO_EXCEL, HISTORY, EXPAND, ID } from "@core/constants";
import { setPropValue } from "@core/utilities/dataModelUtilities";
import { updateSelectedNodeInputDetails, updateTaskDetails, resetSelectedNode, setNodeExecutionStatus, initiateCalculation, resetCalculationTrigger, callSaveDraft} from "@pages/workflowManagement/components/store/workspaceSlice";
import { setWorkSpaceStatus, setonClickDiscardButton } from "@pages/workflowManagement/workspaceManagementSlice";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { cleanInput } from "@core/utilities/clearInput";
import { useTranslation } from "react-i18next";
import { useSearchParams } from 'react-router-dom';

const useTSETaskControlPanel = (props) => {
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const [displayPanel, setDisplayPanel] = useState(false);
  const [panelToggle, setPanelToggle] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [open, setOpen] = useState(false);
  const [getTaskDetails, { loading: loadingInOut }] = useLazyQuery(GET_TASK_DETAILS, { fetchPolicy: 'no-cache' });
  const [discardDraftChanges] = useMutation(DISCARD_DRAFT_CHANGES);
  const [isLoading, setIsLoading] = useState(false);
  const [executionStatus, setExecutionStatus] = useState(taskExecutionStatus.NotStarted);
  const [openTseExportDialog, setOpenTseExportDialog] = useState(false);
  const [openTaskHistoryDialog, setOpenTaskHistoryDialog] = useState(false);
  const [versionNum, setVersionNum] = useState(); 
  const dispatch = useDispatch();
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const propssaveButton = workSpaceSliceInfo.isWorkSpaceSavedOrNot;
  const [taskHistory] = useMutation(TASK_INSTANCE_HISTORY);
  const [markAsCompleted] = useMutation(MARK_AS_COMPLETED);
  const isDirty = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.IsInputDirty);

  const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode);
  const isCanvasLocked = useSelector((store) => store.workspaceStore.isCanvasLocked);
  const { t } = useTranslation();  
  const [isEdit, setIsEdit] = useState(selectedTaskNodeDetails?.nodeDetails?.execution_status === t("Success"));
  const shouldTriggerCalculation = useSelector((state) => state.workspaceStore.shouldTriggerCalculation);
  const isInputsHasAnyValidationErrors = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.isInputsHasAnyValidationErrors);
  const [searchParams, setSearchParams] = useSearchParams();
  const [GetLastAuditSeen] = useLazyQuery(GET_LAST_AUDIT_SEEN, { fetchPolicy: 'no-cache' })
  const [taskInitialData, setTaskInitialData] = useState();
  const [taskLastSeen, setTaskLastSeen] = useState();
  const [taskData, setTaskData] = useState();
  const [taskResponse, setTaskResponse] = useState();

  const historyParamId = searchParams?.get(HISTORY);
  const expandParamLabel = searchParams?.get(EXPAND);
  const taskInstanceId = searchParams?.get(ID);

  useEffect(() => {
    getTaskDetailsInOut();
  }, [workSpaceSliceInfo?.workSpaceId, taskInstanceId, props.taskId]);

  useEffect(() => {
    if (selectedTaskNodeDetails?.nodeDetails) {
      if(!propssaveButton){
        props.handleSaveClick();
      }
      setDisplayPanel(true);
    } else {
      setDisplayPanel(false);
    }
  }, [selectedTaskNodeDetails?.nodeDetails]);

  const LastSeenData = async () => {
    try {
      const res = await GetLastAuditSeen({
      variables: {
        workspaceId: workSpaceSliceInfo?.workSpaceId,
        taskInstanceId: taskInstanceId
      },
      fetchPolicy: 'network-only'
    })
      setTaskInitialData(res?.data?.task_instance_audit_seen?.length)
      setTaskLastSeen(res?.data?.task_instance_audit_seen[0].last_audit_id_seen)
   }catch(error){}
    };

  const taskInstanceHistory = async() => {
    try { 
      const res = await taskHistory({
      variables: {
        task_instance_id: taskInstanceId,
        workspace_id : workSpaceSliceInfo?.workSpaceId
      },
      fetchPolicy: 'network-only'
    });
      setTaskData(res?.data?.fn_get_task_instance_audit)
    }catch(error){} 
  };

  useEffect(() => {
    const taskResData = async () => {
      if(historyParamId && taskInstanceId !==  null){
        try {
          setTaskResponse(true);
          setOpenTaskHistoryDialog(true);
          await LastSeenData();
          await taskInstanceHistory();
        }catch(error){
        }finally{
          setTaskResponse(false);
        }
       } 
    };
    taskResData();
  }, [historyParamId])

  const { data: statusData, loading: statusLoading } = useSubscription(
    GET_NODE_STATUS_ID,
    {
      variables: {
        workspace_id: parseInt(workSpaceSliceInfo?.workSpaceId),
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
    const nodeCopiedFromId = selectedTaskNodeDetails?.nodeDetails?.data?.copiedFrom 
    setIsLoading(true);
    getTaskDetails({
      variables: {
        "objects": {
          "workspace_id": workSpaceSliceInfo?.workSpaceId,
          "task_instance_id": taskInstanceId,
          "task_id": props.taskId,
          "copy_from_task_instance_id": nodeCopiedFromId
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
    props.setIsDirty(false);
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
    const currentTaskId = props.taskId;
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
      props.setPanel(false);
      setSearchParams({})
    }
  }

  const handleDiscardDraft = () => {
    dispatch(setonClickDiscardButton(true));
    //discard all edges of the target node
    setTimeout(() => {
      setIsLoading(true);
      discardDraftChanges({
        variables: {
          "workspace_id": workSpaceSliceInfo?.workSpaceId,
          "task_instance_id": taskInstanceId,
          "client_updated_at": props.updatedAt
        }
      }).then((res) => {
        if(res?.data?.get_task_instance_data[0]?.is_outdated){
          displayErrorSnackBar(t("failedDiscardDraftMessage"));
        }else{
          workSpaceSliceInfo.discardDraftFunction()
          const aliasesData = res?.data?.get_task_instance_data[0]?.in_metadata?.aliases;
          let allAliasesData = Object.values(aliasesData || {});
          let allSourceNodeIdArray = []
          let allNodes = props.reactFlowInstance.getNodes()
          let foundNodes = []
          props.setUpdatedAt(res?.data?.get_task_instance_data[0]?.updated_at);
          handlePanelResponseData(res, null);
          allAliasesData?.map((data) => (
            allSourceNodeIdArray?.push(data.sourceNodeId)
          ))
          foundNodes = allNodes?.filter(data => allSourceNodeIdArray.includes(data.id));
          if(foundNodes.length!==0)
            workSpaceSliceInfo.createEdgesFunction(foundNodes)
          dispatch(updateTaskDetails(JSON.parse(JSON.stringify(res.data.get_task_instance_data[0]))));
          setIsLoading(false);
          dispatch(setonClickDiscardButton(false));
          displaySuccessSnackBar(t("DiscardDraftMsg"));
          dispatch(setWorkSpaceStatus(false));
      }
      })
      props.setIsDirty(false);
    }, 1000)
  }

  const handleTSENodeClickApi = async (isMarkCompleted)=>{
    if (!propssaveButton && isDirty) {
      props.handleSaveClick();
    }else if(propssaveButton && isDirty){
      dispatch(callSaveDraft());
    }
    let cleanedInputData = cleanInput(JSON.parse(JSON.stringify(selectedTaskNodeDetails?.Input?.Input_jsonb)), false, selectedTaskNodeDetails?.InputMetadata?.aliases);
    const inputTSEDataModel = TSE_TASK_IDS.includes(selectedTaskNodeDetails?.nodeDetails?.data?.taskId) ? cleanedInputData : null; 
   await markAsCompleted({
      variables:{
        "workspace_id": workSpaceSliceInfo?.workSpaceId,
        "task_instance_id": taskInstanceId,
        "inputjsonbui": selectedTaskNodeDetails.Input.initInputValues,
        "updated_input_data_model":inputTSEDataModel,
        "input_metadata": selectedTaskNodeDetails?.InputMetadata || {},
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
      setOpenTaskHistoryDialog(true);
      setSearchParams({expand: expandParamLabel, id: taskInstanceId, history: "1"})
    }
  }
  
  const closeTseExportDialog = () => {
    setOpenTseExportDialog(false);
  }

  const  closeHistoryDialog = ()=>{
    setOpenTaskHistoryDialog(false);
    setSearchParams({expand : expandParamLabel, id: taskInstanceId});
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
    openTaskHistoryDialog,
    taskInitialData,
    taskLastSeen,
    taskData,
    closeHistoryDialog,
    taskResponse,
    searchParams,
    outdatedPopup,
    isCanvasLocked,
    selectedTaskNodeDetails,
    isDirty
  };
};

export default useTSETaskControlPanel;

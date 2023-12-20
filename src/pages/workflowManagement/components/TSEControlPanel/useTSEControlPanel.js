import { useEffect, useState } from "react";
import { useLazyQuery, useMutation } from "@apollo/client";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";

import { DISCARD_DRAFT_CHANGES } from "@core/services/dataService/workSpace/mutations";
import { GET_TASK_DETAILS } from "@core/services/dataService/workSpace/queries";
import { taskExecutionStatus } from "@core/enums";
import { DEFAULTVECTORTABNAME } from "@core/constants";
import { setPropValue } from "@core/utilities/dataModelUtilities";
import { updateSelectedNodeInputDetails, updateTaskDetails, resetSelectedNode } from "@pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import { setWorkSpaceStatus, setonClickDiscardButton } from "@pages/workflowManagement/useWorkspaceManagementSlice";
import useSnackBarService from "@core/utilities/useSnackBarService";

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
  const [openConfirmationDialog, setOpenConfirmationDialog] = useState(false);
  const dispatch = useDispatch();
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );

  const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
  
  useEffect(() => {
    getTaskDetailsInOut();
  }, [props.workspaceId, props.taskInstanceId, props.taskId]);

  useEffect(() => {
    if (props.node) {
      setDisplayPanel(true);
    } else {
      setDisplayPanel(false);
    }
  }, [props]);

  useEffect(() => {
    if (props?.getTaskNodeStatus && props?.getTaskNodeStatus?.task_instance_execution[0]?.task_instance_id === parseInt(props.taskInstanceId)) {
      setExecutionStatus(props?.getTaskNodeStatus?.task_instance_execution[0]?.execution_status);
    }
  }, [props.getTaskNodeStatus]);

  /**
   * Get Task Details for initial and well when status is success
   * 
   */
  const getTaskDetailsInOut = () => {
    dispatch(resetSelectedNode());
    const nodeCopiedFromId = props?.node?.data?.copiedFrom
    setIsLoading(true);
    getTaskDetails({
      variables: {
        "objects": {
          "workspace_id": workSpaceSliceInfo?.workSpaceId || props.workspaceId,
          "task_instance_id": props.taskInstanceId,
          "task_id": props.taskId,
          "copy_from_task_instance_id": nodeCopiedFromId
        }
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      handlePanelResponseData(res, null);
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
    - 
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
    if (props.isDirty === true && !outdatedPopup) {
      props.handleConfirmationModal();
      setDisplayPanel(true);
    }
    else {
      setDisplayPanel(false);
      setPanelToggle(false);
      props.setPanel(false);
      props.setSearchParams({})
      props.unSelectNode();
    }
  }

  const handleDraftBtnClick = () => {
    setOpenConfirmationDialog(true);
  }

  const handleDiscardDraft = () => {
    dispatch(setonClickDiscardButton(true));
    //discard all edges of the target node
    setTimeout(() => {
      setIsLoading(true);
      discardDraftChanges({
        variables: {
          "workspace_id": workSpaceSliceInfo?.workSpaceId,
          "task_instance_id": props.taskInstanceId,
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

  return {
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
    handleDraftBtnClick,
    setOpenConfirmationDialog,
    openConfirmationDialog,
    handleDiscardDraft
  };
};

export default useTSETaskControlPanel;

import { useEffect, useState, useCallback } from "react";
import { useSelector, useDispatch } from 'react-redux';
import {setInvalidTaskDuplicateNodes, removeDeletedVersion, setMajorVersion, setSelectedDropdownVersion, setShowVersionPopup, setPublishDialog, setUpdatePullClicked } from "@pages/workflowManagement/workspaceManagementSlice";
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useMutation, useSubscription, useLazyQuery, useQuery } from "@apollo/client";
import ROUTECONSTANT from "@core/routeConstants";
import { SAVE_TEMPLATE, EXPORT_CANVAS, DELETE_VERSIONS, VERSION_HISTORY, OUTDATED, ID, HISTORY, SELECTED_VERSION, NO_STORAGE_VERSION, NEW_VERSION, CURRENTSTATUS, NODE_UPGRADE } from "@core/constants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { DELETE_VERSION, CANVAS_HISTORY, CANCEL_BATCH_REQUEST, GET_UPGRADED_INTEGRATOR, ADD_NEW_INTEGRATORS } from "@core/services/dataService/workSpace/mutations";
import { UPDATE_TIME_SUBSCRIPTION } from "@core/services/dataService/workSpace/subscription";
import { getPublishedButtonStatus, setSelectedNodeDetails, controlPanelClose, setOpenOutdatedContextPopup, setOutdatePopup, setIsTaskUpgradeInProgress, prepareWorkspaceForVersionChange, resetNodeStatusObject, resetNodeMetaStatus, resetNodeDeletedSourcesMap } from "../store/workspaceSlice";
import { GET_LAST_CANVAS_SEEN, GETNODENAME } from "@core/services/dataService/workSpace/queries";
import useConfirmationService from "@core/utilities/useConfirmationService";
import { openProjectHistoryDialog, setOpenCanvasHistoryView, setCanvasData, setCanvasResponse, setCanvasInitialData, setCanvasLastSeen, setHistoryTitle } from "@components/HistoryDialog/store/projectHistorySlice";
import { createSelector } from "@reduxjs/toolkit";
import { taskExecutionStatus, confirmationVariant } from "@core/enums";
import useCanvasLocked from "@customHooks/useCanvasLocked";
import { requestAction } from "@core/utilities/blockableActions/blockableActionsService";

const useWorkspaceHeader = (props) => {
  const [selectedStudyData, setSelectedStudyData] = useState([]);
  const { urlProjectId, studyShortName } = useParams();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  let navigate = useNavigate();
  const { displayAlertConfirmation } = useConfirmationService();
  const [openSaveTemplatePopup, setOpenSaveTemplatePopup] = useState(false);
  const [openExportCanvasPopup, setOpenExportCanvasPopup] = useState(false);
  const [loader,setLoader] = useState(false);
  const {isCanvasLocked, isViewerOrOutdated, isCanvasLockedExceptPublish} = useCanvasLocked();
  const isEyeCanvasPublished = useSelector((store) => store.workspaceStore.isEyeCanvasPublished);
  const isContextOutdated = useSelector((store) => store.workspaceStore.isContextOutdated);
  const [searchParams, setSearchParams] = useSearchParams();
  const [GetLastCanvasSeen] = useLazyQuery(GET_LAST_CANVAS_SEEN, { fetchPolicy: 'no-cache' })
  const [canvasHistory] = useMutation(CANVAS_HISTORY)
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const [ getNodeDetails ] = useLazyQuery(GETNODENAME, { fetchPolicy: 'network-only' });
  const [openTaskUpgradeDialog, setOpenTaskUpgradeDialog] = useState(false);

  // we keep the state for dropdown open / close only to force a re-render whenever the user selects a value from dropdown.
  // hitachi library automatically commits the value chosen by user to the dropdown header, even though we use it like a controlled input.
  // in our flow the the onChange function invokes the request action flow which may or may not result in actual change of state in future.
  // but since hitachi library doesn't wait and immediately commits the dropdown header value, we need to force a re-render so that the component uses the current value state always
  // this is only the reason we manage the state of the dropdown (even though we don't really want to do anything special with it), just to force a re-render.
  const [versionDropdownOpen, setVersionDropdownOpen] = useState(false);
  const invalidTaskDuplicateNodes = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.invalidTaskDuplicateNodes
  );
  const getCanvasDetails = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const [deleteVersion] = useMutation(DELETE_VERSION, {
    fetchPolicy: 'no-cache'
  });

  const getWorkSpaceSaveInfo = createSelector(
    (state) => state.workSpaceSaveInfo,
    (workSpaceSaveInfo) => ({
      openPublishDialog: workSpaceSaveInfo?.openPublishDialog,
      workSpaceId: workSpaceSaveInfo?.workSpaceId,
      allVersions:  workSpaceSaveInfo?.allVersions,
      majorVersion: workSpaceSaveInfo?.majorVersion,
      isCurrentVersionPublished: workSpaceSaveInfo?.isCurrentVersionPublished,
      showVersionPopup: workSpaceSaveInfo?.showVersionPopup
    })
  );

  const { openPublishDialog, workSpaceId, allVersions, majorVersion, isCurrentVersionPublished, showVersionPopup } = useSelector(getWorkSpaceSaveInfo);
  const workSpaceDetail = allVersions?.filter(v => v.version_num === majorVersion)[0];
  const isWorkSpaceInitialized = CURRENTSTATUS in (workSpaceDetail ?? {});
  const workSpaceNodes = getCanvasDetails?.reactFlowInstance?.getNodes?.() ?? [];
  const workspaceOutdated = useSelector((store) => store.workspaceStore.workspaceOutdated);
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const [studyShortNameIntegratorUpgrade,setStudyShortNameIntegratorUpgrade] = useState([]);   //defining study names from which the Integrator Upgrade is available

  const [cancelRequest] = useMutation(CANCEL_BATCH_REQUEST);

  const [addNewIntegrators] = useMutation(ADD_NEW_INTEGRATORS,{
    onCompleted:() => {
      dispatch(setUpdatePullClicked(true));
    },
    onError: (err) => {
      displayErrorSnackBar(t("SnackBar.IntegratorUpdateError"));
    }
  });

  useQuery(GET_UPGRADED_INTEGRATOR, {
    variables:{
      p_target_workspace_id : workSpaceId
    },
    fetchPolicy: 'no-cache',
    onCompleted: (result) => {
      let data = result?.fn_get_missing_integator_studies;
      setStudyShortNameIntegratorUpgrade(data);
    }
  });

  const { data: latestUpdatedWorkspaceTime } = useSubscription(
    UPDATE_TIME_SUBSCRIPTION,
    {
      variables: {
        workspace_id: workSpaceId,
      },
    }
  );

  const currWorkspaceIsEyeCanvas = allVersions?.find(item => item.workspace_id === workSpaceId)?.current_status === OUTDATED;

  const showTemplatePopup = useSelector(
    (appStore) => appStore.predefinedTemplatesStore.showTemplatePopup
  );

  const isTaskUpgradeInProgress = useSelector(store => store.workspaceStore.isTaskUpgradeInProgress);
  const { displayErrorSnackBar, displaySuccessSnackBar } = useSnackBarService();
  const taskInstanceId = searchParams?.get(ID);
  const historyParamId = searchParams?.get(HISTORY);
  const batchUpgradeProgress = useSelector(store => store.workspaceStore.batchUpgradeProgress);

  useEffect(() => {
    if (!props.selectedStudies) return;

    const { project, study } = props.selectedStudies;

    // Ensure `project` and `study` exist and are arrays
    if (Array.isArray(project) && Array.isArray(study)) {
      const selectedStudyIds = project[0]?.selected_studies || [];
      const uniqueSelectedStudies = study.filter((studyData) =>
        selectedStudyIds.includes(studyData.study_id)
      );

      // Set only unique values to avoid duplicates
      setSelectedStudyData(uniqueSelectedStudies);
    }
  }, [props.selectedStudies]);

  useEffect(() => {
    if(currWorkspaceIsEyeCanvas) {
    dispatch(getPublishedButtonStatus(true));
  } else {
    dispatch(getPublishedButtonStatus(false));
  }
  }, [currWorkspaceIsEyeCanvas]);

  const handleStudyTabsChange = (data) => {
    if (props.studyId !== data.study_id) {
      navigate(`/${ROUTECONSTANT.WORKSPACE}/${urlProjectId}/${data.short_name}`);
    }
  };

  //Below function is calling delete version api and displaying snackbar message
  const handleDeleteVersion = (item) => {
    handleCommonConfirmation();
    deleteVersion({
      variables: {
        "workspace_id": workSpaceId
      },
    },
      {
        fetchPolicy: ''
      }).then((res) => {
        if (res?.data) {
          
          if (res?.data?.fn_delete_unpublished_version[0]?.is_version_deleted) {
            dispatch(setInvalidTaskDuplicateNodes([]));
           
            displaySuccessSnackBar(t("SnackBar.DeleteVersion_Successful"));
            dispatch(removeDeletedVersion());
            sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION); // clearing the session on delete version
          } else {
            displayErrorSnackBar(t("SnackBar.DeleteVersion_Failed"));
          }
        }
      }).catch((error) => {
        displayErrorSnackBar(t("SnackBar.DeleteVersion_Failed"));
      });
  }

  const handleExportCanvas = () => {
    requestAction(() => {
      setOpenExportCanvasPopup(true);
      handleCommonConfirmation();
    });
  }

  const handleVersionCreation = () => {
    requestAction(() => {
      props.setOpenDrawer(false)
      props.setShowPaneContext(false);
      handleCommonConfirmation(); 
      dispatch(setShowVersionPopup(true));
    });
  }

  const handleVersionHistory = () =>{
    requestAction(() => {
      dispatch(openProjectHistoryDialog(true));
      dispatch(setOpenCanvasHistoryView(true));
      setSearchParams({ history: "1" });
      dispatch(setSelectedNodeDetails({}));
    });
  }

  const handleSaveTemplate = () =>{
    requestAction(() => {
      setOpenSaveTemplatePopup(true);
      handleCommonConfirmation();
    })
  }

  const confirmDeleteVersion = () => {
    requestAction(async () => {
      handleCommonConfirmation(); 
      showDelayedDeleteConfirmation();
    });
  };

  const showDelayedDeleteConfirmation = () => {
    // using set-timeout so that the previous dirty check cofirmation modal can close properly before this new one
    setTimeout(() => displayAlertConfirmation({
      titleId: t("ControlPanel.DeleteVersion"),
      message: t("WorkSpace.DeleteVersionConfirmationMessage"),
      variant: confirmationVariant.Alert,
      submitButtonText: "Global.Delete",
      onSubmitCallBackFn:() => { handleDeleteVersion() }
    }));
  }

  const handleVersionChange = (selectedVersion) => {
    if (selectedVersion === undefined || selectedVersion === null || majorVersion === selectedVersion?.version) {
      return;
    } 

    requestAction(() => {
      props.setOpenDrawer(false);
      if (isTaskUpgradeInProgress) {
        dispatch(setIsTaskUpgradeInProgress(false));
      }
      dispatch(controlPanelClose());
      setSearchParams({});

      /* using set-timeout here as the asynchronous dispatch calls are completing before the setSearchParams is set to empty object,
         hence in useWorkSpaceCanvas, the searchParams are fetching the taskInstanceId from search params and opening the control panel 
         Now, only once setSearchParams() completes the dispatches are called.
      */

      setTimeout(() => {
        dispatch(resetNodeDeletedSourcesMap());
        dispatch(resetNodeStatusObject());
        dispatch(resetNodeMetaStatus());
        dispatch(setInvalidTaskDuplicateNodes([]));
        dispatch(setSelectedNodeDetails({}));
        dispatch(setSelectedDropdownVersion(selectedVersion?.version));
        dispatch(setMajorVersion(selectedVersion?.version));
        dispatch(prepareWorkspaceForVersionChange());
        sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION);
      })
    });
  };


  const onCanvasMenuOptionClick = (selectedOption) => {
    switch (selectedOption?.name) {
      case NEW_VERSION:
        handleVersionCreation();
      break;
      case VERSION_HISTORY:
        handleVersionHistory();
        break;
      case SAVE_TEMPLATE:
        handleSaveTemplate();
        break;
      case DELETE_VERSIONS:
        confirmDeleteVersion();
        break;
      case EXPORT_CANVAS:
        handleExportCanvas();
        break;
      case NODE_UPGRADE:
        requestAction(() => {
          dispatch(controlPanelClose());
          setSearchParams({});
          setOpenTaskUpgradeDialog(true);
        })
        break;
      default: break;
    }
  }

  const onNewTemplatePopupClose = () => {
    if (props.editTemplate) {
      props.setPreviousValueID(-1);
    }
    setOpenSaveTemplatePopup(false);
  }
  const closeExporCanvasWindow = () => {
    setOpenExportCanvasPopup(false);
  }

  const handlePublishDialog = async() => {
    if (invalidTaskDuplicateNodes?.length > 0){
      displayErrorSnackBar(t("SnackBar.DuplicateNodeErrorPublishMsg"));
      return;
    }

    let filteredNodes = [];
    await getNodeDetails({
      variables: { workspaceId: workSpaceId, projectId: urlProjectId },
    }).then((res) => {
      const nodeDetails = res?.data?.fn_get_saved_nodes_details || [];
      filteredNodes = nodeDetails.filter(
        (node) =>
          node.execution_status === taskExecutionStatus.Calculating ||
          node.execution_status === taskExecutionStatus.Queued ||
          node.execution_status === taskExecutionStatus.Initiated
      );
    });
    if (filteredNodes.length) {
      displayErrorSnackBar(t("SnackBar.NodeIsCalculating"));
      return;
    }

    requestAction(() => {
      handleCommonConfirmation();
      props?.setOpenDrawer(false);
      dispatch(setPublishDialog(true));
    });
  }

  const handleClosePublishDialog = useCallback(() => {
    dispatch(setPublishDialog(false));
  });

  const navigateToLandingPage = () => {
    navigate(`/${ROUTECONSTANT.ProjectLanding}/${urlProjectId}`);
  }

  const onHomeClick = () => {
    navigate(`/${ROUTECONSTANT.PROJECT}`);
  }

  const handleCommonConfirmation =()=>{
    setSearchParams({});
    dispatch(controlPanelClose()); 
  }
  
  const canvasVersionHistory = async() => {
    try { 
      const res = await canvasHistory({
      variables: {
        "workspaceid": workSpaceId
      },
      fetchPolicy: 'network-only'
    });
    dispatch(setCanvasData(res?.data?.fn_get_workspace_audit))
    }catch(error){};
  }

  const LastSeenData = async() => {
    try { 
      const res = await GetLastCanvasSeen({
      variables: {
        workspaceId: workSpaceId
      },
      fetchPolicy: 'network-only'
    });
      dispatch(setCanvasInitialData(res?.data?.workspace_audit_seen?.length));
      dispatch(setCanvasLastSeen(res?.data?.workspace_audit_seen[0].last_audit_id_seen))
    }catch(error){};
  }

  useEffect(() => {
    const canvasResData = async () => {
      if(historyParamId && taskInstanceId === null){
        try {
          dispatch(setCanvasResponse(true))
          dispatch(openProjectHistoryDialog(true)); 
          dispatch(setOpenCanvasHistoryView(true));
          dispatch(setHistoryTitle(t("WorkSpace.VersionHistoryLabel")))
          await LastSeenData();
          await canvasVersionHistory();
        }finally{
          dispatch(setCanvasResponse(false))
        }
       } 
    };
    canvasResData();
  }, [historyParamId]);


  const bannerAction = () => {
    if (workspaceOutdated) {
      dispatch(setOutdatePopup(true));
    } else if (isContextOutdated) {
      dispatch(setOpenOutdatedContextPopup(true));
    } else if (isTaskUpgradeInProgress) {
      cancelRequest({
        variables: {
          workspaceid: workSpaceId,
        },
      }).catch((err) => {
        displayErrorSnackBar(t("SnackBar.NodeUpgradesFailed"));
      });
    } else if (studyShortNameIntegratorUpgrade?.length > 0) {
      handleIntegratorUpdate();
    }
  }

  function handleIntegratorUpdate(){
    let studyIds =  studyShortNameIntegratorUpgrade.map(e => (e?.source_study_id)).join(',');
    addNewIntegrators({
      variables:{
        p_target_workspace_id : workSpaceId,
        p_source_study_id: '{'+studyIds+'}'
      }
    });
  }

  return {
    invalidTaskDuplicateNodes,
    handleStudyTabsChange,
    selectedStudyData,
    studyShortName,
    handleVersionCreation,
    handleVersionChange,
    handleDeleteVersion,
    onCanvasMenuOptionClick,
    openSaveTemplatePopup,
    onNewTemplatePopupClose,
    openExportCanvasPopup,
    setOpenExportCanvasPopup,
    closeExporCanvasWindow,
    showTemplatePopup,
    openPublishDialog,
    handlePublishDialog,
    handleClosePublishDialog,
    loader,
    setLoader,
    navigateToLandingPage,
    onHomeClick,
    isCanvasLocked,
    isViewerOrOutdated,
    isCanvasLockedExceptPublish,
    isContextOutdated,
    isPublished,
    workspaceOutdated,
    isEyeCanvasPublished,
    isViewerRole,
    currWorkspaceIsEyeCanvas,
    allVersions,
    majorVersion,
    isCurrentVersionPublished, 
    showVersionPopup,
    autoUpdateTime: latestUpdatedWorkspaceTime?.workspace[0]?.workspace_updated_at?.updated_at,
    isWorkSpaceInitialized,
    isNodeUpgradeAvailable: latestUpdatedWorkspaceTime?.workspace[0]?.any_changes,
    openTaskUpgradeDialog,
    setOpenTaskUpgradeDialog,
    workSpaceNodes, 
    isTaskUpgradeInProgress,
    bannerAction,
    batchUpgradeProgress,
    studyShortNameIntegratorUpgrade,
    versionDropdownOpen,
    setVersionDropdownOpen,

  };
}
export default useWorkspaceHeader;
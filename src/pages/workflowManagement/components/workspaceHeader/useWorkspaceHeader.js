import { useEffect, useState } from "react";
import { useSelector, useDispatch } from 'react-redux';
import {setWorkspaceId, setInvalidTaskDuplicateNodes, setIsStudyClicked, setIsPublishButtonClicked, removeDeletedVersion, setMajorVersion, setSelectedDropdownVersion, setShowVersionPopup, setPublishDialog } from "@pages/workflowManagement/workspaceManagementSlice";
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useSubscription, useLazyQuery } from "@apollo/client";
import ROUTECONSTANT from "@core/routeConstants";
import { DROPDOWN_VERSION, SAVE_TEMPLATE, EXPORT_CANVAS, DELETE_VERSIONS, VERSION_HISTORY, OUTDATED, ID, HISTORY, SELECTED_VERSION, NO_STORAGE_VERSION, NEW_VERSION, CURRENTSTATUS, NODE_UPGRADE } from "@core/constants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { displayTemplates } from '@components/predefinedTemplates/store/predefinedTemplatesSlice';
import { DELETE_VERSION, CANVAS_HISTORY, CANCEL_BATCH_REQUEST, GET_UPGRADED_INTEGRATORS, WORKSPACE_INTEGRATORS_UPGRADE } from "@core/services/dataService/workSpace/mutations";
import { UPDATE_TIME_SUBSCRIPTION } from "@core/services/dataService/workSpace/subscription";
import { getPublishedButtonStatus, updateIsPublished, setSelectedNodeDetails, controlPanelClose, setControlPanelDirty, setOpenOutdatedContextPopup, setOutdatePopup, setIsTaskUpgradeInProgress } from "../store/workspaceSlice";
import { setAggregatorPanelDirty } from '@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice';
import { GET_LAST_CANVAS_SEEN, GETNODENAME } from "@core/services/dataService/workSpace/queries";
import { useSearchParams } from 'react-router-dom';
import useConfirmationService from "@core/utilities/useConfirmationService";
import { openProjectHistoryDialog, setOpenCanvasHistoryView, setCanvasData, setCanvasResponse, setCanvasInitialData, setCanvasLastSeen, setHistoryTitle } from "@components/HistoryDialog/store/projectHistorySlice";
import { createSelector } from "@reduxjs/toolkit";
import { taskExecutionStatus } from "@core/enums";
import useCanvasLocked from "@customHooks/useCanvasLocked";

const useWorkspaceHeader = (props) => {
  const [selectedStudyData, setSelectedStudyData] = useState([]);
  const { urlProjectId, studyShortName } = useParams();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  let navigate = useNavigate();
  const { displayDefaultConfirmation, displayOKDefaultConfirmation } = useConfirmationService();
  const [openSaveTemplatePopup, setOpenSaveTemplatePopup] = useState(false);
  const [openExportCanvasPopup, setOpenExportCanvasPopup] = useState(false);
  const saveDraftAggregator = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.isAggregatorPanelDirty);
  const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);
  const [loader,setLoader] = useState(false);
  const {isCanvasLocked, isViewerOrOutdated} = useCanvasLocked();
  const isEyeCanvasPublished = useSelector((store) => store.workspaceStore.isEyeCanvasPublished);
  const isContextOutdated = useSelector((store) => store.workspaceStore.isContextOutdated);
  const [searchParams, setSearchParams] = useSearchParams();
  const [GetLastCanvasSeen] = useLazyQuery(GET_LAST_CANVAS_SEEN, { fetchPolicy: 'no-cache' })
  const [canvasHistory] = useMutation(CANVAS_HISTORY)
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const [ getNodeDetails ] = useLazyQuery(GETNODENAME, { fetchPolicy: 'network-only' });
  const [openTaskUpgradeDialog, setOpenTaskUpgradeDialog] = useState(false);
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
  const workSpaceDetail = allVersions?.filter(v => parseFloat(v.version_num) === parseFloat(majorVersion))[0];
  const isWorkSpaceInitialized = CURRENTSTATUS in (workSpaceDetail ?? {});
  const workSpaceNodes = getCanvasDetails?.reactFlowInstance?.getNodes?.() ?? [];
  const workspaceOutdated = useSelector((store) => store.workspaceStore.workspaceOutdated);
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const [studyShortNameIntegratorUpgrade,setStudyShortNameIntegratorUpgrade] = useState([]);   //defining study names from which the Integrator Upgrade is available
  const [integratorUpgradesData, setIntegratorUpgradesData] = useState([]);   //setting the integrator data available for upgrade
  const [cancelRequest] = useMutation(CANCEL_BATCH_REQUEST,{
    onCompleted:(res) => {
      props.getWorkspaceDetailsApi();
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

  const [getIntegratorUpgrades] = useMutation(GET_UPGRADED_INTEGRATORS, {
    variables:{
      targetworkspaceid : workSpaceId
    },
    onCompleted: (result) => {
      let data = result?.fn_get_upgraded_integrators;
      setIntegratorUpgradesData(data);
      setStudyShortNameIntegratorUpgrade(new Set(data.map(e => e.study_name)));
    }
  });
  const [upgradeIntegrators] = useMutation(WORKSPACE_INTEGRATORS_UPGRADE);
  const currWorkspaceIsEyeCanvas = allVersions?.find(item => item.workspace_id === workSpaceId)?.current_status === OUTDATED;

  const showTemplatePopup = useSelector(
    (appStore) => appStore.predefinedTemplatesStore.showTemplatePopup
  );

  const isTaskUpgradeInProgress = useSelector(store => store.workspaceStore.isTaskUpgradeInProgress);
  const { displayErrorSnackBar, displaySuccessSnackBar } = useSnackBarService();
  const taskInstanceId = searchParams?.get(ID);
  const historyParamId = searchParams?.get(HISTORY);
  const batchUpgradeProgress = useSelector(store => store.workspaceStore.batchUpgradeProgress);

  // Below useEffect is for calling the getIntegratorUpgrades api 
  useEffect(() => {
    getIntegratorUpgrades();
  },[workSpaceId]);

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
  }, [currWorkspaceIsEyeCanvas])

  const handleStudyTabsChange = (data) => {
    dispatch(setInvalidTaskDuplicateNodes([]));
    dispatch(updateIsPublished(false));
    if (isTaskUpgradeInProgress) {
      dispatch(setIsTaskUpgradeInProgress(false));
    }
    props.setShowPaneContext(false);
    if (data?.study_id !== props.studyId && majorVersion.length === undefined) {
      dispatch(displayTemplates(false));
    }
    if (data?.study_id !== props.studyId && majorVersion.length !== undefined) {
      dispatch(displayTemplates(false));
    }
    if (props.isDirty === true) {
      displayDefaultConfirmation({
        message: "Global.WorkspaceDirtyWarningMsg", onSubmitCallBackFn: () => {
          dispatch(setIsStudyClicked(true));
          if (data?.study_id !== props.studyId) {
            handleChangeInStudy(data);
            handleCommonConfirmation();
          }
       }
     });
    }
    else {
      if (props.studyId !== data.study_id) {
        handleChangeInStudy(data);
        }
      }
    
  };

  const handleChangeInStudy = (data) => {
    let index = data?.key
    props.setOpenDrawer(false);
    dispatch(controlPanelClose());
    props.setStudy(data);
    sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION);
    props.setSelection(index)
    props.setStudyId(data.study_id);
    dispatch(setSelectedNodeDetails({}));
    navigate(`/${ROUTECONSTANT.WORKSPACE}/${urlProjectId}/${data.short_name}/V${majorVersion}`);
  }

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

  const handleConfirmationPopUp = () => {
    if(props.isDirty){
      displayDefaultConfirmation({ message: "Global.WorkspaceDirtyWarningMsg", onSubmitCallBackFn: () => {
        setOpenExportCanvasPopup(true);
        handleCommonConfirmation();
      }})
    }
    else
      setOpenExportCanvasPopup(true);
  }

  const handleVersionCreation = () => {
    props.setOpenDrawer(false)
    props.setShowPaneContext(false);
    if (props.isDirty) {
      props.headerChangeHandler(DROPDOWN_VERSION, true);
      displayDefaultConfirmation({ message: "Global.WorkspaceDirtyWarningMsg", onSubmitCallBackFn: () => { handleConfirmationWindow()}});
    } else {
      dispatch(setShowVersionPopup(true));
    }
  }

  const handleVersionHistory = () =>{
    if(props.isDirty){
      displayDefaultConfirmation({ message: "Global.WorkspaceDirtyWarningMsg", onSubmitCallBackFn: () => { handleConfirmationWindowForHistory()}});
    }
    else{
      handleConfirmationWindowForHistory();
    }
    
  }
  const handleDeleteVersionConfirmation = () =>{
    displayOKDefaultConfirmation({
      message: "WorkSpace.DeleteVersionConfirmationMessage",
      onSubmitCallBackFn:() => { handleDeleteVersion() }
    });
  }

  const handleSaveTemplate = () =>{
    if(props.isDirty){
      displayDefaultConfirmation({ message: "Global.WorkspaceDirtyWarningMsg", onSubmitCallBackFn: () => {
        setOpenSaveTemplatePopup(true);
        handleCommonConfirmation();
      }})
    }
    else
      setOpenSaveTemplatePopup(true);
  }

  const handleVersionDeletion = () =>{
    if (props?.isDirty) {
      displayOKDefaultConfirmation({
        message: "Global.WorkspaceDirtyWarningMsg",
        onSubmitCallBackFn: () => handleDeleteVersionConfirmation()()
      });
    }
    else {
      handleDeleteVersionConfirmation();
    }
  }

  const handleConfirmationWindow = () => {
    handleCommonConfirmation(); 
    dispatch(setShowVersionPopup(true));
  }

  const handleConfirmationWindowForHistory = () => {
    dispatch(openProjectHistoryDialog(true));
    dispatch(setOpenCanvasHistoryView(true));
    setSearchParams({ history: "1" });
    dispatch(setSelectedNodeDetails({}));
    dispatch(setAggregatorPanelDirty(false));
    dispatch(setControlPanelDirty(false))
  }


  const handleVersionChange = (selectedVersion) => {
    dispatch(setInvalidTaskDuplicateNodes([]));
    props.setOpenDrawer(false);
    if (isTaskUpgradeInProgress) {
      dispatch(setIsTaskUpgradeInProgress(false));
    }
    if (selectedVersion === undefined || selectedVersion === null || majorVersion === selectedVersion?.version) {
      return;
    } else {
      props.setShowPaneContext(false);
      if (props.isDirty) {
        props.headerChangeHandler(t("WorkSpace.newVersion"), selectedVersion?.version);
        displayDefaultConfirmation({
          message: "Global.WorkspaceDirtyWarningMsg", onSubmitCallBackFn: () => {
            dispatch(setSelectedNodeDetails({}));
            sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION);
            dispatch(setSelectedDropdownVersion(selectedVersion?.version));
            dispatch(setMajorVersion(selectedVersion?.version));
            handleCommonConfirmation();
          }
        });
      } else {
        handleConfirmationWindowVersionChange(selectedVersion)
      }
    }
  };

  const handleConfirmationWindowVersionChange = (selectedVersion) => { 
    dispatch(setSelectedNodeDetails({}));
    sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION);
    dispatch(setSelectedDropdownVersion(selectedVersion?.version));
    dispatch(setMajorVersion(selectedVersion?.version));
    handleCommonConfirmation(); 
  }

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
        handleVersionDeletion();
        break;
      case EXPORT_CANVAS:
        handleConfirmationPopUp();
        break;
      case NODE_UPGRADE:
        dispatch(controlPanelClose());
        setSearchParams({});
        setOpenTaskUpgradeDialog(true);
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
    if(invalidTaskDuplicateNodes?.length > 0){
      displayErrorSnackBar(t("SnackBar.DuplicateNodeErrorPublishMsg"));
      return;
    }
    if(isAggregatorPanelDirty || props?.isDirty){
      displayDefaultConfirmation({
        message: "Global.WorkspaceDirtyWarningMsg", onSubmitCallBackFn: () => {
        dispatch(setIsPublishButtonClicked(true))
        dispatch(setPublishDialog(!openPublishDialog));
        handleCommonConfirmation();
      }})
    }else{
      dispatch(setPublishDialog(!openPublishDialog));
    }
    props?.setOpenDrawer(false);
  }

  const navigateToLandingPage = () => {
    dispatch(setInvalidTaskDuplicateNodes([]));
    if (majorVersion?.length !== 0 || majorVersion?.length !== undefined) {
      dispatch(displayTemplates(false));
    }
    if (props?.isDirty) {
      displayDefaultConfirmation({ message: "Global.WorkspaceDirtyWarningMsg", onSubmitCallBackFn: () => { handleConfirmationWindowLandingPage()}});
    } else {
        navigate(`/${ROUTECONSTANT.ProjectLanding}/${urlProjectId}`);
        sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION);
        dispatch(setSelectedNodeDetails({}));
        dispatch(setWorkspaceId(null));
    }
  }

  const handleConfirmationWindowLandingPage = () => {
     handleCommonConfirmation();
    navigate(`/${ROUTECONSTANT.ProjectLanding}/${urlProjectId}`);
    sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION);
    dispatch(setWorkspaceId(null));
  }

  const handleCommonConfirmation =()=>{
    setSearchParams({});
    dispatch(controlPanelClose()); 
    dispatch(setSelectedNodeDetails({}));
    dispatch(setAggregatorPanelDirty(false));    
    dispatch(setControlPanelDirty(false));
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
    if(workspaceOutdated){ 
      dispatch(setOutdatePopup(true))
     }
     if(isContextOutdated){
       dispatch(setOpenOutdatedContextPopup(true))
     }
     if(isTaskUpgradeInProgress){
      cancelRequest({                     
        variables:{
            workspaceid: workSpaceId
        }
       }).catch(err => {
          displayErrorSnackBar(t("SnackBar.NodeUpgradesFailed"));
       });  
     }
     if(studyShortNameIntegratorUpgrade?.size > 0){
      upgradeIntegrators({
        variables: {
          targetworkspaceid: workSpaceId,
          upgradedintegrators: integratorUpgradesData,
        },
      }).then((res) => {
        props.getWorkspaceDetailsApi();
      });
     }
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
    loader,
    setLoader,
    navigateToLandingPage,
    isCanvasLocked,
    isViewerOrOutdated,
    isContextOutdated,
    isPublished,
    workspaceOutdated,
    isEyeCanvasPublished,
    saveDraftAggregator,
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
    studyShortNameIntegratorUpgrade
  };
}
export default useWorkspaceHeader;
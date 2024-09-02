import { useEffect, useState } from "react";
import { useSelector, useDispatch } from 'react-redux';
import {setIsStudyClicked, setIsPublishButtonClicked, setIsDashboardButtonClicked, removeDeletedVersion, setMajorVersion, setSelectedDropdownVersion, setShowVersionPopup, setPublishDialog } from "@pages/workflowManagement/workspaceManagementSlice";
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useSubscription, useLazyQuery } from "@apollo/client";

import ROUTECONSTANT from "@core/routeConstants";
import { STUDY, DROPDOWN_VERSION, SAVE_TEMPLATE, EXPORT_CANVAS, DELETE_VERSIONS, VERSION_HISTORY, OUTDATED, ARCHIVED, ID, HISTORY, SELECTED_VERSION, NO_STORAGE_VERSION, NEW_VERSION, TASK_UPGRADE } from "@core/constants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { displayTemplates } from '@components/predefinedTemplates/store/predefinedTemplatesSlice';
import { DELETE_VERSION, CANVAS_HISTORY } from "@core/services/dataService/workSpace/mutations";
import { UPDATE_TIME_SUBSCRIPTION } from "@core/services/dataService/workSpace/subscription";
import { getPublishedButtonStatus, updateIsPublished, setSelectedNodeDetails, controlPanelClose } from "../store/workspaceSlice";
import { CONTEXT_UPDATE_STATUS } from "@core/services/dataService/workSpace/subscription";
import { GET_LAST_CANVAS_SEEN } from "@core/services/dataService/workSpace/queries";
import { useSearchParams } from 'react-router-dom';
import { setOpenTaskUpgradeDialog } from "./store/taskUpgradeSlice";
import useConfirmationService from "@core/utilities/useConfirmationService";
import { openProjectHistoryDialog, setOpenCanvasHistoryView, setCanvasData, setCanvasResponse, setCanvasInitialData, setCanvasLastSeen, setHistoryTitle } from "@components/HistoryDialog/store/projectHistorySlice";
import { createSelector } from "@reduxjs/toolkit";

const useWorkspaceHeader = (props) => {
  const [selectedStudyData, setSelectedStudyData] = useState([]);
  const { urlProjectId, studyShortName } = useParams();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  let navigate = useNavigate();
  const { displayDefaultConfirmation, closeConfirmationPopUp, displayOKDefaultConfirmation } = useConfirmationService();
  const [openSaveTemplatePopup, setOpenSaveTemplatePopup] = useState(false);
  const [openExportCanvasPopup, setOpenExportCanvasPopup] = useState(false);
  const saveDraftAggregator = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.isAggregatorPanelDirty);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
  const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);
  const [loader,setLoader] = useState(false);
  const isCanvasLocked = useSelector((store) => store.workspaceStore.isCanvasLocked);
  const isEyeCanvasPublished = useSelector((store) => store.workspaceStore.isEyeCanvasPublished);
  const isProjectArchived = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === ARCHIVED);
  const isWorkspaceOutdated = useSelector((store) => store.workspaceStore.isWorkspaceOutdated);
  const [searchParams, setSearchParams] = useSearchParams();
  const [GetLastCanvasSeen] = useLazyQuery(GET_LAST_CANVAS_SEEN, { fetchPolicy: 'no-cache' })
  const [canvasHistory] = useMutation(CANVAS_HISTORY)
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const updatedAt = useSelector((store) => store.workSpaceSaveInfo.workspaceUpdatedAt);
  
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
      isWorkSpaceSavedOrNot: workSpaceSaveInfo?.isWorkSpaceSavedOrNot,
      isCurrentVersionPublished: workSpaceSaveInfo?.isCurrentVersionPublished,
      showVersionPopup: workSpaceSaveInfo?.showVersionPopup
    })
  );

  const { openPublishDialog, workSpaceId, allVersions, majorVersion, isWorkSpaceSavedOrNot, isCurrentVersionPublished, showVersionPopup } = useSelector(getWorkSpaceSaveInfo);

  const { data: latestUpdatedWorkspaceTime } = useSubscription(
    UPDATE_TIME_SUBSCRIPTION,
    {
      variables: {
        workspace_id: workSpaceId,
      },
    }
  );

  const { data: contextOutdatedData} = useSubscription(
    CONTEXT_UPDATE_STATUS,
    {
      variables: {
        workspaceId: workSpaceId,
      },
    }
  );

  const isContextOutdated = contextOutdatedData?.workspace[0]?.is_context_outdated;
  const currWorkspaceIsEyeCanvas = allVersions?.find(item => item.workspace_id === workSpaceId)?.current_status === OUTDATED;

  const showTemplatePopup = useSelector(
    (appStore) => appStore.predefinedTemplatesStore.showTemplatePopup
  );

  const { displayErrorSnackBar, displaySuccessSnackBar } = useSnackBarService();
  const taskInstanceId = searchParams?.get(ID);
  const historyParamId = searchParams?.get(HISTORY);

  useEffect(() => {
    props.selectedStudies?.project[0]?.selected_studies?.map((data) => {
      props.selectedStudies?.study?.map((studyData, index) => {
        if (data === studyData.study_id) {
          setSelectedStudyData(oldValue => [...oldValue, studyData]);
        }
      })
    });
  }, [props.selectedStudies]);

  useEffect(() => {
    if(currWorkspaceIsEyeCanvas) {
    dispatch(getPublishedButtonStatus(true));
  } else {
    dispatch(getPublishedButtonStatus(false));
  }
  }, [currWorkspaceIsEyeCanvas])

  const handleStudyTabsChange = (data) => {
    let index = data?.key;
    dispatch(updateIsPublished(false));
    props.setNewNodesFromResponse(true)
    props.setShowPaneContext(false);
    if (data?.study_id !== props.studyId && majorVersion.length === undefined) {
      dispatch(displayTemplates(false));
    }
    if (data?.study_id !== props.studyId && majorVersion.length !== undefined) {
      dispatch(displayTemplates(false));
    }
    if (props.isDirty === true || isWorkSpaceSavedOrNot === false) {
      dispatch(setIsStudyClicked(true));
      if (data?.study_id !== props.studyId) {
        props.setStudy(data);
      }
    }
    else {
      if (props.studyId !== data.study_id) {
        props.setOpenDrawer(false);
        dispatch(controlPanelClose());
        props.setStudy(data);
        if (!props.saveButton && latestUpdatedWorkspaceTime?.workspace[0]?.updated_at === updatedAt) {
          if (data?.study_id !== props.studyId) {
            props.headerChangeHandler(STUDY);
            props.setIndex(index)
          }
        } else {
          sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION);
          props.setSelection(index)
          props.setStudyId(data.study_id);
          dispatch(setSelectedNodeDetails({}));
          navigate(`/${ROUTECONSTANT.WORKSPACE}/${urlProjectId}/${data.short_name}/V${majorVersion}`);
        }
      }
    }
  };

  //Below function is called on clicking Delete Version button 
  const onClickDeleteVersion = () => {
    displayOKDefaultConfirmation({ 
      message: "DeleteVersionConfirmationMessage", 
      onSubmitCallBackFn:() => { handleDeleteVersion() } 
    });
  }

  //Below function is calling delete version api and displaying snackbar message
  const handleDeleteVersion = (item) => {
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
            displaySuccessSnackBar(t("DeleteVersion_Successful"));
            setSearchParams({});
            dispatch(controlPanelClose());
            dispatch(removeDeletedVersion());
            sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION); // clearing the session on delete version
            dispatch(setSelectedNodeDetails({}));
          } else {
            displayErrorSnackBar(t("DeleteVersion_Failed"));
          }
        }
      }).catch((error) => {
        displayErrorSnackBar(t("DeleteVersion_Failed"));
      });
  }

  const handleConfirmationPopUp = () => {
    setOpenExportCanvasPopup(true);
  }

  const handleVersionCreation = () => {
    props.setOpenDrawer(false)
    props.setNewNodesFromResponse(true)
    props.setShowPaneContext(false);
    if (props.isDirty) {
      props.headerChangeHandler(DROPDOWN_VERSION, true);
      displayDefaultConfirmation({ message: "WorkspaceDirtyWarningMsg", onSubmitCallBackFn: () => { handleConfirmationWindow()}});
    } else if (!props.saveButton) {
      props.handleSaveClick();
      dispatch(setShowVersionPopup(true));
    } else {
      dispatch(setShowVersionPopup(true));
    }
  }

  const handleConfirmationWindow = () => {
    closeConfirmationPopUp(); 
    dispatch(controlPanelClose()); 
    dispatch(setSelectedNodeDetails({}));
    dispatch(setShowVersionPopup(true));
    setSearchParams({});
  }

  const handleVersionChange = (selectedVersion) => {
    props.setOpenDrawer(false)
    props.setNewNodesFromResponse(true)
    if (selectedVersion === undefined || selectedVersion === null || majorVersion === selectedVersion?.version) {
      return;
    } else {
      props.setShowPaneContext(false);
      if (!props.saveButton || props.isDirty) {
        props.headerChangeHandler(t("newVersion"), selectedVersion?.version);
      } else {
        sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION);
        dispatch(setSelectedDropdownVersion(selectedVersion?.version));
        dispatch(setMajorVersion(selectedVersion?.version));
        dispatch(setSelectedNodeDetails({}));
        dispatch(controlPanelClose());
        setSearchParams({});
      }
    }
  };


  const onCanvasMenuOptionClick = (selectedOption) => {
    switch (selectedOption?.name) {
      case NEW_VERSION:
        handleVersionCreation();
      break;
      case VERSION_HISTORY:
        dispatch(openProjectHistoryDialog(true));
        dispatch(setOpenCanvasHistoryView(true));
        setSearchParams({ history: "1" });
        dispatch(setSelectedNodeDetails({}));
        break;
      case SAVE_TEMPLATE:
        if (!props.saveButton) {
          props.handleSaveClick();
          setOpenSaveTemplatePopup(true);
        } else {
          setOpenSaveTemplatePopup(true);
        }
        break;
      case DELETE_VERSIONS: 
        displayOKDefaultConfirmation({ 
          message: "DeleteVersionConfirmationMessage", 
          onSubmitCallBackFn:() => { handleDeleteVersion() } 
        });
        break;
      case EXPORT_CANVAS: if (!props.saveButton) {
        props.handleSaveClick();
        handleConfirmationPopUp()
      } else {
        handleConfirmationPopUp();
      }
        break;
      case TASK_UPGRADE:
        dispatch(setOpenTaskUpgradeDialog(true))
        break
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

  const handlePublishDialog = () => {
    if(!isWorkSpaceSavedOrNot){
      props.handleSaveClick();
    } 
    if((isAggregatorPanelDirty || props?.isDirty) && isWorkSpaceSavedOrNot){
      dispatch(setIsPublishButtonClicked(true))
    }else{
      dispatch(setPublishDialog(!openPublishDialog));
    }
    props?.setOpenDrawer(false);
  }

  const navigateToLandingPage = () => {
    if (majorVersion?.length !== 0 || majorVersion?.length !== undefined) {
      dispatch(displayTemplates(false));
    }
    if (props?.isDirty === true || isWorkSpaceSavedOrNot === false) {
      dispatch(setIsDashboardButtonClicked(true));
    } else {
        navigate(`/${ROUTECONSTANT.ProjectLanding}/${urlProjectId}`);
        sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION);
        dispatch(setSelectedNodeDetails({}));
    }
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
          dispatch(setHistoryTitle(t("VersionHistoryLabel")))
          await LastSeenData();
          await canvasVersionHistory();
        }finally{
          dispatch(setCanvasResponse(false))
        }
       } 
    };
    canvasResData();
  }, [historyParamId]);

  return {
    handleStudyTabsChange,
    selectedStudyData,
    studyShortName,
    handleVersionCreation,
    handleVersionChange,
    onClickDeleteVersion,
    handleDeleteVersion,
    onCanvasMenuOptionClick,
    openSaveTemplatePopup,
    onNewTemplatePopupClose,
    openExportCanvasPopup,
    setOpenExportCanvasPopup,
    closeExporCanvasWindow,
    showTemplatePopup,
    workSpaceNodes,
    openPublishDialog,
    handlePublishDialog,
    loader,
    setLoader,
    navigateToLandingPage,
    isCanvasLocked,
    isContextOutdated,
    isEyeCanvasPublished,
    isProjectArchived,
    isWorkspaceOutdated,
    saveDraftAggregator,
    isViewerRole,
    currWorkspaceIsEyeCanvas,
    allVersions,
    majorVersion,
    isCurrentVersionPublished, 
    showVersionPopup,
    autoUpdateTime: latestUpdatedWorkspaceTime?.workspace[0]?.workspace_updated_at?.updated_at
  };
}
export default useWorkspaceHeader;
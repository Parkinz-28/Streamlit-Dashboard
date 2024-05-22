import { useEffect, useState } from "react";
import { useSelector, useDispatch } from 'react-redux';
import { removeDeletedVersion, setIsAggregatorPanelOpen, setMajorVersion, setSelectedDropdownVersion, setShowVersionPopup, setPublishDialog } from "@pages/workflowManagement/workspaceManagementSlice";
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useSubscription, useLazyQuery } from "@apollo/client";

import ROUTECONTANT from "@core/routeConstants";
import { STUDY, DROPDOWN_VERSION, SAVE_TEMPLATE, EXPORT_CANVAS, DELETE_VERSIONS, VERSION_HISTORY, OUTDATED, ARCHIVED, EXPAND, HISTORY } from "@core/constants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { displayTemplates } from '@components/predefinedTemplates/store/predefinedTemplatesSlice';
import { DELETE_VERSION, CANVAS_HISTORY } from "@core/services/dataService/workSpace/mutations";
import { UPDATE_TIME_SUBSCRIPTION } from "@core/services/dataService/workSpace/subscription";
import { getPublishedButtonStatus, updateIsPublished } from "../store/workspaceSlice";
import { CONTEXT_UPDATE_STATUS } from "@core/services/dataService/workSpace/subscription";
import { GET_LAST_CANVAS_SEEN } from "@core/services/dataService/workSpace/queries";
import { useSearchParams } from 'react-router-dom';

const useWorkspaceHeader = (props) => {
  const [selectedStudyData, setSelectedStudyData] = useState([]);
  const { urlProjectId, studyShortName, projectStage } = useParams();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  let navigate = useNavigate();
  const [openDeleteVersionConfirmationPopup, setOpenDeleteVersionConfirmationPopup] = useState(false);
  const [openSaveTemplatePopup, setOpenSaveTemplatePopup] = useState(false);
  const [openExportCanvasPopup, setOpenExportCanvasPopup] = useState(false);
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const saveDraftAggregator = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.isAggregatorPanelDirty);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
  const openPublishDialog= workSpaceSliceInfo.openPublishDialog;
  const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);
  const [loader,setLoader] = useState(false);
  const [openHistoryDialog, setOpenHistoryDialog] = useState(false);
  const isCanvasLocked = useSelector((store) => store.workspaceStore.isCanvasLocked);
  const isEyeCanvasPublished = useSelector((store) => store.workspaceStore.isEyeCanvasPublished);
  const isProjectArchived = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === ARCHIVED);
  const isWorkspaceOutdated = useSelector((store) => store.workspaceStore.isWorkspaceOutdated);
  const [canvasData, setCanvasData] = useState();
  const [canvasLastSeen, setCanvasLastSeen] = useState();
  const [canvasInitialData, setCanvasInitialData] = useState();
  const [canvasResponse, setCanvasResponse] = useState();
  const [openCanvasHistoryView, setOpenCanvasHistoryView] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [GetLastCanvasSeen] = useLazyQuery(GET_LAST_CANVAS_SEEN, { fetchPolicy: 'no-cache' })
  const [canvasHistory] = useMutation(CANVAS_HISTORY)
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);

  const [deleteVersion] = useMutation(DELETE_VERSION, {
    fetchPolicy: 'no-cache'
  });

  const { data: latestUpdatedWorkspaceTime, loading:updateTimeLoading } = useSubscription(
    UPDATE_TIME_SUBSCRIPTION,
    {
      variables: {
        workspace_id: workSpaceSliceInfo.workSpaceId,
      },
    }
  );

  const { data: contextOutdatedData} = useSubscription(
    CONTEXT_UPDATE_STATUS,
    {
      variables: {
        workspaceId: workSpaceSliceInfo?.workSpaceId,
      },
    }
  );

  const isContextOutdated = contextOutdatedData?.workspace[0]?.is_context_outdated;
  const publishBtnStatus = workSpaceSliceInfo?.allVersions?.find(item => item.workspace_id === workSpaceSliceInfo.workSpaceId)?.current_status === OUTDATED;

  const showTemplatePopup = useSelector(
    (appStore) => appStore.predefinedTemplatesStore.showTemplatePopup
  );

  const { displayErrorSnackBar, displaySuccessSnackBar } = useSnackBarService();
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
    if(publishBtnStatus) {
    dispatch(getPublishedButtonStatus(true));
  } else {
    dispatch(getPublishedButtonStatus(false));
  }
  }, [publishBtnStatus])

  const handleStudyTabsChange = (e, data, index) => {
    dispatch(updateIsPublished(false));
    props.setNewNodesFromResponse(true)
    props.setShowPaneContext(false);
    if (data?.study_id !== props.studyId && workSpaceSliceInfo.majorVersion.length === undefined) {
      dispatch(displayTemplates(false));
    }
    if (data?.study_id !== props.studyId && workSpaceSliceInfo.majorVersion.length !== undefined) {
      dispatch(displayTemplates(false));
    }
    if (props.isDirty === true || workSpaceSliceInfo.isWorkSpaceSavedOrNot === false) {
      props.handleConfirmationModal();
      props.setClicked(prevState => ({
        ...props.initialClickedData,
        isStudyClicked: true
      }));
      if (data?.study_id !== props.studyId) {
        props.setStudy(data);
      }
    }
    else if (workSpaceSliceInfo?.saveDraftAggregator === true) {
      props.handleConfirmationModal();
      props.setClicked(prevState => ({
        ...props.initialClickedData,
        isStudyClicked: true
      }));
      if (data?.study_id !== props.studyId) {
        props.setStudy(data);
      }
    }
    else {
      if (props.studyId !== data.study_id) {
        props.setOpenDrawer(false);
        props.setPanel(false);
        props.setStudy(data);
        dispatch(setIsAggregatorPanelOpen(false));
        if (!props.saveButton && latestUpdatedWorkspaceTime?.workspace[0]?.updated_at === props.updatedAt) {
          if (data?.study_id !== props.studyId) {
            props.headerChangeHandler(STUDY);
            props.setIndex(index)
          }
        } else {
          props.setSelection(index)
          props.setStudyId(data.study_id);
          navigate(`/${ROUTECONTANT.WORKSPACE}/${urlProjectId}/${data.short_name}/V${workSpaceSliceInfo?.majorVersion}`)
        }
      }
    }
  };

  //Below function is called on clicking Delete Version button 
  const onClickDeleteVersion = () => {
    setOpenDeleteVersionConfirmationPopup(true);
  }

  //Below function is calling delete version api and displaying snackbar message
  const handleDeleteVersion = (item) => {
    deleteVersion({
      variables: {
        "workspace_id": workSpaceSliceInfo.workSpaceId
      },
    },
      {
        fetchPolicy: ''
      }).then((res) => {
        if (res?.data) {
          if (res?.data?.fn_delete_unpublished_version[0]?.is_version_deleted) {
            displaySuccessSnackBar(t("DeleteVersion_Successful"));
            props?.setSearchParams({});
            props.setPanel(false);
            dispatch(removeDeletedVersion());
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
    props.setOpenIntregtorDrawer(false)
    props.setOpenDrawer(false)
    props.setNewNodesFromResponse(true)
    props.setShowPaneContext(false);
    if (props.isDirty || workSpaceSliceInfo?.saveDraftAggregator === true) {
      props.headerChangeHandler(DROPDOWN_VERSION, true);
    } else if (!props.saveButton) {
      props.handleSaveClick();
      dispatch(setShowVersionPopup(true));
    } else {
      dispatch(setShowVersionPopup(true));
    }
  }

  const handleVersionChange = (selectedVersion) => {
    props.setOpenDrawer(false)
    props.setNewNodesFromResponse(true)
    if (selectedVersion === undefined || selectedVersion === null || workSpaceSliceInfo?.majorVersion === selectedVersion?.version) {
      return;
    } else {
      props.setShowPaneContext(false);
      if (!props.saveButton || props.isDirty || workSpaceSliceInfo?.saveDraftAggregator === true) {
        props.headerChangeHandler(t("newVersion"), selectedVersion?.version);
      } else {
        dispatch(setSelectedDropdownVersion(selectedVersion?.version));
        dispatch(setMajorVersion(selectedVersion?.version));
        props.setPanel(false);
        props.setSearchParams({});
      }
    }
  };

  const onCanvasMenuOptionClick = (selectedOption) => {
    switch (selectedOption?.name) {
      case VERSION_HISTORY:
           setOpenHistoryDialog(true);
           setOpenCanvasHistoryView(true);
           setSearchParams({ history: "1" })
        break;
      case SAVE_TEMPLATE:
        if (!props.saveButton) {
          props.handleSaveClick();
          setOpenSaveTemplatePopup(true);
        } else {
          setOpenSaveTemplatePopup(true);
        }
        break;
      case DELETE_VERSIONS: setOpenDeleteVersionConfirmationPopup(true);
        break;
      case EXPORT_CANVAS: if (!props.saveButton) {
        props.handleSaveClick();
        handleConfirmationPopUp()
      } else {
        handleConfirmationPopUp();
      }
        break;
      default: break;
    }
  }

  const closeHistoryDialog = () => {
    setOpenHistoryDialog(false)
    setSearchParams({});
  }

  const onNewTemplatePopupClose = () => {
    setOpenSaveTemplatePopup(false);
  }
  const closeExporCanvasWindow = () => {
    setOpenExportCanvasPopup(false);
  }

  const handlePublishDialog = () => {
    if(!workSpaceSliceInfo.isWorkSpaceSavedOrNot){
      props.handleSaveClick();
    } 
    if((isAggregatorPanelDirty || props?.isDirty) && workSpaceSliceInfo.isWorkSpaceSavedOrNot){
      props.setClicked(prevState => ({
        ...props.initialClickedData,
        isPublishButtonClicked: true
      }));
      props.handleConfirmationModal();
    }else{
      dispatch(setPublishDialog(!openPublishDialog));
    }
    props?.setOpenDrawer(false);
  }

  const navigateToLandingPage = () => {
    if (workSpaceSliceInfo?.majorVersion?.length !== 0 || workSpaceSliceInfo?.majorVersion?.length !== undefined) {
      dispatch(displayTemplates(false));
    }
    if (props?.isDirty === true || workSpaceSliceInfo?.isWorkSpaceSavedOrNot === false) {
      props.handleConfirmationModal();
      props.setClicked(prevState => ({
        ...props.initialClickedData,
        isDashboardButtonClicked: true
      }));
    } else {
        navigate(`/${ROUTECONTANT.ProjectLanding}/${urlProjectId}`);
    }
  }

  const canvasVersionHistory = async() => {
    try { 
      const res = await canvasHistory({
      variables: {
        "workspaceid": workSpaceSliceInfo.workSpaceId
      },
      fetchPolicy: 'network-only'
    });
    setCanvasData(res?.data?.fn_get_workspace_audit)
    }catch(error){};
  }

  const LastSeenData = async() => {
    try { 
      const res = await GetLastCanvasSeen({
      variables: {
        workspaceId: workSpaceSliceInfo?.workSpaceId
      },
      fetchPolicy: 'network-only'
    });
      setCanvasInitialData(res?.data?.workspace_audit_seen?.length)
      setCanvasLastSeen(res?.data?.workspace_audit_seen[0].last_audit_id_seen)
    }catch(error){};
  }

  useEffect(() => {
    const canvasResData = async () => {
      if(searchParams?.get(HISTORY) && searchParams?.get(EXPAND) ===  null){
        try {
          setCanvasResponse(true);
          setOpenHistoryDialog(true);
          setOpenCanvasHistoryView(true)
          await LastSeenData();
          await canvasVersionHistory();
        }finally{
          setCanvasResponse(false);
        }
       } 
    };
    canvasResData();
  }, [searchParams?.get(HISTORY)])

  return {
    handleStudyTabsChange,
    selectedStudyData,
    studyShortName,
    handleVersionCreation,
    workSpaceSliceInfo,
    handleVersionChange,
    onClickDeleteVersion,
    openDeleteVersionConfirmationPopup,
    setOpenDeleteVersionConfirmationPopup,
    handleDeleteVersion,
    onCanvasMenuOptionClick,
    openSaveTemplatePopup,
    onNewTemplatePopupClose,
    openExportCanvasPopup,
    setOpenExportCanvasPopup,
    closeExporCanvasWindow,
    saveDraftAggregator,
    showTemplatePopup,
    workSpaceNodes,
    openPublishDialog,
    handlePublishDialog,
    loader,
    setLoader,
    navigateToLandingPage,
    openHistoryDialog,
    closeHistoryDialog,
    isCanvasLocked,
    isContextOutdated,
    isEyeCanvasPublished,
    isProjectArchived,
    isWorkspaceOutdated,
    canvasData,
    canvasInitialData,
    canvasLastSeen,
    canvasResponse,
    openCanvasHistoryView,
    isViewerRole
  };
}
export default useWorkspaceHeader;
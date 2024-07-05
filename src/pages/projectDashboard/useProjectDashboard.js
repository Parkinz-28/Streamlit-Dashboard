import { useState, useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { useLazyQuery, useMutation } from "@apollo/client";
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { GET_PROJECT_NAME, GET_ALL_PROJECT_ID } from "@core/services/dataService/workSpace/queries";
import ROUTECONSTANT from "@core/routeConstants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { GET_PROJECT_DETAILS, GET_LAST_AUDIT_SEEN, GET_CANVAS_PUBLISH_DATA} from "@core/services/dataService/projects/queries";
import { UPDATE_PROJECT_STATUS, AUDIT_TRACING } from "@core/services/dataService/projects/mutations";
import { ARCHIVED, ARCHIVE, ACTIVE, UNARCHIVE, PROJECT_HISTORY, EXPAND } from "@core/constants";
import { GET_ALL_PROJECTS } from "@core/services/dataService/projects/queries";
import { projectConfigClickHandle, loadProjectDetails, updateIsPublished } from "@pages/workflowManagement/components/store/workspaceSlice";
import { useSearchParams } from 'react-router-dom';
import { displayTemplates } from '@components/predefinedTemplates/store/predefinedTemplatesSlice';
import { setProjectIconClick, setAllVersions, setHomeButtonClicked, setOutdatePopup, setOutdatedPopupStatus, resetButtons } from "@pages/workflowManagement/workspaceManagementSlice";
const useProjectDashboard = () => {
  const [loadingPage, setLoadingPage] = useState(false);
  const { urlProjectId, projectStage } = useParams();
  const [selectedStudies, setSelectedStudies] = useState();
  const [openEditProject, setOpenEditProject] = useState(false);
  const [selectedProjectData, setSelectedProjectData] = useState({});
  const [openConfirmationModal, setOpenConfirmationModal] = useState(false);
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { displaySuccessSnackBar } = useSnackBarService();
  const workSpaceId = useSelector((state) => state.workSpaceSaveInfo?.workSpaceId);
  const projectInfo = useSelector(
    (state) => state.workspaceStore.selectedProject
  );
  const isDirty = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.IsInputDirty);
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);
  const [currentProjectStatus, setCurrentProjectStatus] = useState(null);
  const [getProjectDetails] = useLazyQuery(GET_PROJECT_DETAILS, { fetchPolicy: 'network-only' })
  const Navigate = useNavigate();
  const [getProjectStatus] = useLazyQuery(GET_PROJECT_NAME, { fetchPolicy: 'no-cache' });
  const [getAllProjectId, { data: projectId, loading: projectloading, error: projectError }] = useLazyQuery(GET_ALL_PROJECT_ID, { fetchPolicy: 'no-cache' });
  const [isDetailsUpdated, setIsDetailsUpdated] = useState(false);
  const [openHistoryDialog, setOpenHistoryDialog] = useState(false);
  const [openProjectHistory, setOpenProjectHistory] = useState(false)
  const [openStageWindow, setOpenStageWindow] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const roles = useSelector((appSlice) => appSlice.appPrivileges);
  const [auditTracing] = useMutation(AUDIT_TRACING);
  const [auditLastSeen, setAuditLastSeen] = useState();
  const [auditInitialData, setAuditInitialData] = useState();
  const [auditResponse, setAuditResponse] = useState();
  const [auditData, setAuditData] = useState();
  const [viewPublish,setViewPublish] = useState('');
  const [GetLastAuditSeen] = useLazyQuery(GET_LAST_AUDIT_SEEN, { fetchPolicy: 'no-cache' })
  const [updateProjectStatus] = useMutation(UPDATE_PROJECT_STATUS, {
    refetchQueries: [
      {
        query: GET_ALL_PROJECTS
      }
    ]
  });
  const [GetCanvasPublishData] = useLazyQuery(GET_CANVAS_PUBLISH_DATA, { fetchPolicy: 'network-only' })

  useEffect(() => {
    setLoadingPage(true);
    showObsoleteMarker(urlProjectId);
     getAllProjectId().then((res) => {
      const data =   res?.data?.project.filter((data) => {
          return data?.project_id == urlProjectId && data?.project_id;
        });
      if(data?.length === 0){ 
        Navigate(`/${ROUTECONSTANT.NOTFOUND}`);
      }
      
     });
    getProjectStatus({
      variables: {
        project_id: urlProjectId
      }
    },
      {
        fetchPolicy: 'network-only'
      }).then((res) => {
        if (res) {
          dispatch(
            loadProjectDetails({
              projectId: urlProjectId,
              groupName: res?.data?.project[0]?.stage,
              studyName: projectInfo?.studyName,
              projectName: res?.data?.project[0]?.project_name,
              studies: res?.data?.study,
              projectStatus: res?.data?.project[0]?.status,
              shortName: res?.data?.project[0]?.short_name,
              visibility: res?.data?.project[0]?.visibility,
              projectStage: res?.data?.project[0]?.project_stage
            })
          );
          setCurrentProjectStatus(res?.data?.project[0]?.status);
          const selectedStudyData = [];
          res?.data?.project?.[0]?.selected_studies?.forEach(element => {
            for(let i = 0; i < res?.data?.study?.length; i++){
              if(res?.data?.study[i]?.study_id === element){
                selectedStudyData.push(res?.data?.study[i]);
              }
            }
          });
          setSelectedStudies(selectedStudyData);
          setLoadingPage(false);
          setIsDetailsUpdated(false);
        }
      }).catch(() => {
        setLoadingPage(false);
        setIsDetailsUpdated(false);
      });
  }, [urlProjectId, isDetailsUpdated, workSpaceId])

  const handleStudyCardClick = (item) => {
    const baseURL = `/${ROUTECONSTANT.WORKSPACE}/${projectInfo?.projectId}`;
    Navigate({ pathname: `${baseURL}/${item?.short_name}` });
  }

  const handleCreateProjectDialog = (openEditProject, successEditProject = false) => {
    setOpenEditProject(openEditProject);
    if (successEditProject) {
      displaySuccessSnackBar(t("CreateProjectSuccesMessage"));
      setIsDetailsUpdated(true);
    }
  }

  const handleProjectConfig = () => {
    dispatch(projectConfigClickHandle(true));
    getProjectDetails({ variables: { projectid: urlProjectId } })
      .then(res => { setSelectedProjectData(res?.data?.project[0]); setOpenEditProject(true); })
  }

  useEffect(() => {
    const auditResData = async () => {
    if (searchParams?.get(EXPAND)) {
      try {
      setAuditResponse(true);
      setOpenHistoryDialog(true);
      setOpenProjectHistory(true);
      await LastSeenData();
      await auditDataTracing();
    }finally{
      setAuditResponse(false);
    }
   }
  };
  auditResData();
}, [searchParams?.get(EXPAND)])

  const auditDataTracing = async() => {
    try { 
      const res = await auditTracing({
      variables: {
        "p_project_id": urlProjectId
      },
      fetchPolicy: 'network-only'
    });
      setAuditData(res?.data?.fn_get_project_audit);
    }catch(error){};
  }

  const LastSeenData = async() => {
    try { 
      const res = await GetLastAuditSeen({
      variables: {
        projectId: urlProjectId
      },
      fetchPolicy: 'network-only'
    });
      setAuditInitialData(res?.data?.project_audit_seen?.length)
      setAuditLastSeen(res?.data?.project_audit_seen[0].last_audit_id_seen)
    }catch(error){};
  }
  const onHome = () => {
    dispatch(setProjectIconClick(true));
    dispatch(setHomeButtonClicked(true));
    if (workSpaceSliceInfo?.majorVersion?.length !== 0 || workSpaceSliceInfo?.majorVersion?.length !== undefined) {
      dispatch(displayTemplates(false));
    }
    if ((!workSpaceSliceInfo.isWorkSpaceSavedOrNot || isDirty || isAggregatorPanelDirty) && !outdatedPopup) {
      return
    } else {
      Navigate(`/${ROUTECONTANT.PROJECT}`)
      dispatch(setAllVersions([]));
      dispatch(setOutdatePopup(false));
      dispatch(setOutdatedPopupStatus(false));
      dispatch(updateIsPublished(false));
      dispatch(resetButtons());
    }
    document.title = t('Gridstar');
  };

  const openPanel = (item) => {
    if (item.id === PROJECT_HISTORY) {
      setOpenHistoryDialog(true);
      setOpenProjectHistory(true);
      setSearchParams({ expand: item?.id.toLowerCase() })
    }
    if (item.id === ARCHIVE) {
      setOpenConfirmationModal(true);
    } else {
      if (item.id === UNARCHIVE) {
        updateProjectStatus({
          variables: {
            projectId: projectInfo?.projectId,
            newStatus: ACTIVE
          }
        });
        setIsDetailsUpdated(true);
      }
    }
  }

  const closeHistoryDialog = () => {
    setOpenHistoryDialog(false)
    setSearchParams({});
  }

  const handleArchiveUpdate = () => {
    updateProjectStatus({
      variables: {
        projectId: urlProjectId,
        newStatus: ARCHIVED,
      }
    }).then((res) => {
      setOpenConfirmationModal(false);
      setIsDetailsUpdated(true);
    });
  }

  const openStagePopUp = () => {
    setOpenStageWindow(true);
  }

  const showObsoleteMarker = (projectId)=>{
    GetCanvasPublishData(
      {
        variables: {
          projectId: projectId,
        },
      },
      {
        fetchPolicy: "network-only",
      }
    )
    .then((res) => {
      setViewPublish(res?.data);
    })
    .catch((err) => {});
  }

  return {
    loadingPage,
    selectedStudies,
    handleStudyCardClick,
    projectInfo,
    openEditProject,
    handleCreateProjectDialog,
    setOpenEditProject,
    handleProjectConfig,
    selectedProjectData,
    openPanel,
    openConfirmationModal,
    setOpenConfirmationModal,
    handleArchiveUpdate,
    currentProjectStatus,
    roles,
    openHistoryDialog,
    closeHistoryDialog,
    openStageWindow,
    openStagePopUp,
    setOpenStageWindow,
    openProjectHistory,
    auditData,
    auditLastSeen,
    auditInitialData,
    auditResponse,
    viewPublish,
    onHome
  }
}

export default useProjectDashboard;
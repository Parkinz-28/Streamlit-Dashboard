import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from 'react-i18next';
import { useMsal } from "@azure/msal-react";
import { useLazyQuery, useMutation } from "@apollo/client";
import { GET_PROJECT_NAME, GET_ALL_PROJECT_ID } from "@core/services/dataService/workSpace/queries";
import ROUTECONSTANT from "@core/routeConstants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { GET_PROJECT_DETAILS, GET_LAST_AUDIT_SEEN, GET_CANVAS_PUBLISH_DATA, GET_PROJECT_MEMBER_ROLE, GET_ALL_PROJECTS} from "@core/services/dataService/projects/queries";
import { UPDATE_PROJECT_STATUS, AUDIT_TRACING , LEAVE_PROJECT } from "@core/services/dataService/projects/mutations";
import { ARCHIVED, ARCHIVE, ACTIVE, UNARCHIVE, PROJECT_HISTORY, EXPAND , EXIT_PROJECT} from "@core/constants";
import { projectConfigClickHandle, loadProjectDetails } from "@pages/workflowManagement/components/store/workspaceSlice";
import { onHomeClicked } from "@pages/workflowManagement/workspaceManagementSlice";
import useConfirmationService from "@core/utilities/useConfirmationService";
import { setIsMemberDialogDirty } from "@pages/projectManagement/projectManagementSlice";
import { openProjectHistoryDialog, setAuditData, setAuditResponse, setOpenProjectHistory, setAuditInitialData, setAuditLastSeen, setHistoryTitle } from "@components/HistoryDialog/store/projectHistorySlice";

const useProjectDashboard = () => {
  const { displayAlertConfirmation } = useConfirmationService();
  const { urlProjectId } = useParams();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const Navigate = useNavigate();
  const { instance } = useMsal();
  const { displaySuccessSnackBar , displayErrorSnackBar } = useSnackBarService();

  const [loadingPage, setLoadingPage] = useState(false);
  const [selectedStudies, setSelectedStudies] = useState();
  const [openEditProject, setOpenEditProject] = useState(false);
  const [selectedProjectData, setSelectedProjectData] = useState({});
  const [currentProjectStatus, setCurrentProjectStatus] = useState(null);
  const [getAllProjectId] = useLazyQuery(GET_ALL_PROJECT_ID, { fetchPolicy: 'no-cache' });
  const [isDetailsUpdated, setIsDetailsUpdated] = useState(false);
  const [openStageWindow, setOpenStageWindow] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [LeaveProject] = useMutation(LEAVE_PROJECT);
  const [viewPublish, setViewPublish] = useState('');
  const [approvedProjectMembers, setApprovedProjectMembers] = useState([]);
  const [getProjectDetails] = useLazyQuery(GET_PROJECT_DETAILS, { fetchPolicy: 'network-only' })
  const [getProjectStatus] = useLazyQuery(GET_PROJECT_NAME, { fetchPolicy: 'no-cache' });
  const [GetLastAuditSeen] = useLazyQuery(GET_LAST_AUDIT_SEEN, { fetchPolicy: 'no-cache' });
  const [GetCanvasPublishData] = useLazyQuery(GET_CANVAS_PUBLISH_DATA, { fetchPolicy: 'network-only' });
  const [getProjectMemberRole] = useLazyQuery(GET_PROJECT_MEMBER_ROLE, { fetchPolicy: 'no-cache' });
  const [openProjectMemberWindow, setOpenProjectMemberWindow] = useState(false);

  const workSpaceId = useSelector((state) => state.workSpaceSaveInfo?.workSpaceId);
  const projectInfo = useSelector((state) => state.workspaceStore.selectedProject);
  const roles = useSelector((appSlice) => appSlice.appPrivileges);

  const [auditTracing] = useMutation(AUDIT_TRACING);
  const [updateProjectStatus] = useMutation(UPDATE_PROJECT_STATUS, {
    refetchQueries: [
      {
        query: GET_ALL_PROJECTS
      }
    ]
  });
  const expandParamLabel = searchParams?.get(EXPAND);
  const accountId = instance?.getActiveAccount()?.localAccountId;
  const isProjectMember = approvedProjectMembers?.find(member => { return member.user_id === accountId}) !== undefined;

  useEffect(() => {
    getInitialMembersInProject();
  }, []);

  const getInitialMembersInProject = () => {
    getProjectMemberRole({
      variables: {
        projectid: urlProjectId
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      const memberRoles = res?.data?.fn_get_all_project_members[0]?.project_member?.p_project?.members;
      const getApprovedMembers = memberRoles.filter((member) => member?.project_members_request_status === null);
      setApprovedProjectMembers(getApprovedMembers);
    }).catch(() => {
      displayErrorSnackBar(t('FailedToGetMemberDetails'))
    });
  };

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
  };

  const handleCreateProjectDialog = (openEditProject, successEditProject = false, showSnackbar = true) => {
    setOpenEditProject(openEditProject);
    if (successEditProject) {
      showSnackbar && displaySuccessSnackBar(t("CreateProjectSuccesMessage"));
      setIsDetailsUpdated(true);
    }
  };

  const handleProjectConfig = () => {
    dispatch(projectConfigClickHandle(true));
    getProjectDetails({ variables: { projectid: urlProjectId } })
      .then(res => { setSelectedProjectData(res?.data?.project[0]); setOpenEditProject(true); });
  };

  useEffect(() => {
    const auditResData = async () => {
    if (expandParamLabel) {
      try {
      dispatch(setAuditResponse(true));
      dispatch(openProjectHistoryDialog(true));
      dispatch(setOpenProjectHistory(true));
      dispatch(setHistoryTitle(t("ProjectHistoryLabel")))
      await LastSeenData();
      await auditDataTracing();
    }finally{
      dispatch(setAuditResponse(false))
    }
   }
  };
  auditResData();
}, [expandParamLabel])

  const auditDataTracing = async() => {
    try { 
      const res = await auditTracing({
      variables: {
        "p_project_id": urlProjectId
      },
      fetchPolicy: 'network-only'
    });
      dispatch(setAuditData(res?.data?.fn_get_project_audit))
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
      dispatch(setAuditInitialData(res?.data?.project_audit_seen?.length))
      dispatch(setAuditLastSeen(res?.data?.project_audit_seen[0].last_audit_id_seen))
    }catch(error){};
  }
  const redirectToAllProject = () => {
    dispatch(onHomeClicked(true));
  };

  const openPanel = (item) => {
    if (item.id === PROJECT_HISTORY) {
      dispatch(openProjectHistoryDialog(true));
      dispatch(setOpenProjectHistory(true));
      setSearchParams({ expand: item?.id.toLowerCase() });
    }
    if (item.id === EXIT_PROJECT) {
      displayAlertConfirmation({titleId: "LeaveProject", message:"LeaveProjectMsg", submitButtonText: "Leave", onSubmitCallBackFn:() => { handleLeaveProject();} })
    }
    if (item.id === ARCHIVE) {
      displayAlertConfirmation({titleId: "ArchiveConfirmationTitle", submitButtonText: "Archive", message: "ArchiveConfirmationMsg", onSubmitCallBackFn:() => { handleArchiveUpdate();} })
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
  };

  const handleArchiveUpdate = () => {
    updateProjectStatus({
      variables: {
        projectId: urlProjectId,
        newStatus: ARCHIVED,
      }
    }).then((res) => {
      setIsDetailsUpdated(true);
    });
  };

  const handleLeaveProject = async () => {
    try {
      await LeaveProject({
        variables: {
          projectId: urlProjectId
        }
      });
      displaySuccessSnackBar(t("SuccessLeaveProjectMsg"));
      Navigate(`/${ROUTECONSTANT.PROJECT}`)
    } catch (error) {
      displayErrorSnackBar(error?.graphQLErrors?.[0]?.message)
    }
  };

  const openStagePopUp = () => {
    setOpenStageWindow(true);
  };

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
  };

  const handleProjectMember = () => {
    setOpenProjectMemberWindow(true)
  }

  const closeMemberDialog = () => {
    setOpenProjectMemberWindow(false)
    dispatch(setIsMemberDialogDirty(false))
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
    currentProjectStatus,
    roles,
    openStageWindow,
    openStagePopUp,
    setOpenStageWindow,
    viewPublish,
    redirectToAllProject,
    handleLeaveProject,  
    handleProjectMember,
    openProjectMemberWindow,
    closeMemberDialog,
    urlProjectId,
    isProjectMember
  };
};

export default useProjectDashboard;

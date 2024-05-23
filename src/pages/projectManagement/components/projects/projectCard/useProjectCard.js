import { useState, useEffect, useRef } from "react";
import { useTranslation } from 'react-i18next';
import { useMutation, useLazyQuery } from "@apollo/client";
import { useNavigate } from 'react-router-dom';
import { useMsal } from "@azure/msal-react";
import { useDispatch, useSelector } from "react-redux";

import {
  PIN_PROJECTS,
  UNPIN_PROJECT,
  UPDATE_PROJECT_STATUS,
} from "@core/services/dataService/projects/mutations";
import { EDIT_PROJECT, PROJECT_INFO, MEMBER, DUPLICATE_PROJECT, ACTIVE, ARCHIVED, ARCHIVE, UNARCHIVE, ROLE_PRIVILEGES } from "@core/constants";
import { MAX_PINNED_PROJECTS, CARD_TAG_MAX_LENGTH } from "@core/config";
import {
  GET_ALL_PROJECTS,
  GET_PINNED_PROJECTS,
  GET_PROJECT_DETAILS,
  SEARCH_PROJECTS
} from "@core/services/dataService/projects/queries";
import ROUTECONTANT from "@core/routeConstants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { loadProjectDetails } from '@pages/workflowManagement/components/store/workspaceSlice';

const useProjectCard = ({ allProjectsRefetch, studiesData }) => {
  /**
   * State displaying popper Menu,
  */
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const Navigate = useNavigate();
  const { t } = useTranslation();
  const { instance } = useMsal();
  const [open, setOpen] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [isIconDisabled, setIsIconDisabled] = useState(false);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [openDuplicateConfirmationDialog, setOpenDuplicateConfirmationDialog] = useState(false);
  const [projectRoles, setProjectRoles] = useState("");
  const [applicationRoles, setApplicationRoles] = useState("")
  const roles = useSelector((appSlice) => appSlice.appPrivileges);
  const [openEditProject, setOpenEditProject] = useState(false);
  const [openProjectInfo, setOpenProjectInfo] = useState(false);
  const [getProjectDetails, { refetch }] = useLazyQuery(GET_PROJECT_DETAILS, { fetchPolicy: 'network-only' })
  const [selectedProjectData, setSelectedProjectData] = useState({});
  const dispatch = useDispatch();
  const [overflowActive, setOverflowActive] = useState(false);
  const projectTitleRef = useRef(null);

  const isOverflowActive = (event) => {
    return event.offsetHeight < event.scrollHeight || event.offsetWidth < event.scrollWidth;
  }
  useEffect(() => {
    if (isOverflowActive(projectTitleRef.current)) {
      setOverflowActive(true);
      return;
    }
    setOverflowActive(false);
  }, [isOverflowActive]);
  
  const [updateProjectStatus] = useMutation(UPDATE_PROJECT_STATUS, {
    refetchQueries: [
      {
        query: GET_ALL_PROJECTS,
        variables: {
          objects: {
            filter_status: null,
            filter_fromdate: null,
            filter_todate: null,
            filter_tags: null,
            filter_user_ids: null,
          },
          filter_limit: null,
          filter_offset: null,
          user_id: instance.getActiveAccount()?.idTokenClaims?.oid
        },
      },
      {
        query: GET_PINNED_PROJECTS,
        variables: {
          userid: instance.getActiveAccount()?.idTokenClaims?.oid,
        },
      },
      {
        query: SEARCH_PROJECTS,
        variables: {
          shortName: null,
          projectName: null,
          user_id: instance.getActiveAccount()?.idTokenClaims?.oid
        }
      }
    ]
  })

  useEffect(() => {
    if (roles?.application.length > 0) {
      setApplicationRoles(roles?.application)
    }
    if (roles?.projects.length > 0) {
      setProjectRoles(roles?.projects)
    }
  }, [roles]);

  const openPanel = (event, item, data, isPinnedClicked, setIsPinnedClicked) => {
     event.stopPropagation();
    /**
     *  to get the context menu unique id for popper placement
     */
    // setOpen([item.id]);
    if (item.id === PROJECT_INFO) {
      getProjectDetails({ variables: { projectid: data?.project_id } })
        .then(res => { setSelectedProjectData(res?.data?.project[0]); setOpenProjectInfo(true); })
      refetch();
    }
    if (item.id === EDIT_PROJECT) {
      getProjectDetails({ variables: { projectid: data?.project_id } })
        .then(res => { setSelectedProjectData(res?.data?.project[0]); setOpenEditProject(true); })
      refetch();
    }
    setOpenDialog(item.id === MEMBER ? true : null)

    if (item.id === DUPLICATE_PROJECT) {
      setOpenDuplicateConfirmationDialog(true);
    }
    if (item.id === ARCHIVE) {
      setConfirmationDialog(true);
    }
    else {
      if (item.id === UNARCHIVE) {
        updateProjectStatus({
          variables: {
            projectId: data.project_id,
            newStatus: ACTIVE
          }
        }).then(() => {
          setIsPinnedClicked(!isPinnedClicked)
        });
      }
    }
  };

  const handleArchiveUpdate = (data, isPinnedClicked, setIsPinnedClicked) => {
    updateProjectStatus({
      variables: {
        projectId: data?.project_id,
        newStatus: ARCHIVED,
      }
    }).then(() => {
      setIsPinnedClicked(!isPinnedClicked);
      setConfirmationDialog(false);
    });
  }

  const handleCreateProjectDialog = (openEditProject, successEditProject = false) => {
    setOpenEditProject(openEditProject);
    setOpenProjectInfo(openEditProject);
    if (successEditProject) {
      displaySuccessSnackBar(t("CreateProjectSuccesMessage"))
    }
  };

  const [pinProjects] = useMutation(PIN_PROJECTS, {
    refetchQueries: [
      {
        query: GET_PINNED_PROJECTS,
        variables: {
          userid: instance.getActiveAccount()?.idTokenClaims?.oid,
        },
      },
      {
        query: GET_ALL_PROJECTS,
        variables: {
          objects: {
            filter_status: null,
            filter_fromdate: null,
            filter_todate: null,
            filter_tags: null,
            filter_user_ids: null,
          },
          filter_limit: null,
          filter_offset: null,
          user_id: instance.getActiveAccount()?.idTokenClaims?.oid
        },
      },
      {
        query: SEARCH_PROJECTS,
        variables: {
          shortName: null,
          projectName: null,
          user_id: instance.getActiveAccount()?.idTokenClaims?.oid
        }
      }
    ],
  });

  const [unPinProjects] = useMutation(UNPIN_PROJECT, {
    refetchQueries: [
      {
        query: GET_ALL_PROJECTS,
        variables: {
          objects: {
            filter_status: null,
            filter_fromdate: null,
            filter_todate: null,
            filter_tags: null,
            filter_user_ids: null,
          },
          filter_limit: null,
          filter_offset: null,
          user_id: instance.getActiveAccount()?.idTokenClaims?.oid
        },
      },
      {
        query: GET_PINNED_PROJECTS,
        variables: {
          userid: instance.getActiveAccount()?.idTokenClaims?.oid,
        },
      },
      {
        query: SEARCH_PROJECTS,
        variables: {
          shortName: null,
          projectName: null,
          user_id: instance.getActiveAccount()?.idTokenClaims?.oid
        }
      }
    ],
  });

  /**
   * unpinning the Project
   */
  const unPinnningProject = (event, projectData, isPinnedClicked, setIsPinnedClicked) => {
    event.stopPropagation();
    const getUnPinProjectResponse = unPinProjects({
      variables: {
        userid: instance.getActiveAccount()?.idTokenClaims?.oid,
        projectid: projectData?.project_id,
      },
    });
    getUnPinProjectResponse.then((res) => {
      setIsPinnedClicked(!isPinnedClicked)
    })
  };

  /**
   * pinning the Project
   */
  const pinningProject = (projectData, pinnedProjectsData, isPinnedClicked, setIsPinnedClicked) => {
    let sortedProjects = pinnedProjectsData && [
      ...pinnedProjectsData.pinned_project,
    ];
    let sortedpinned = [];
    sortedProjects?.forEach((e) => {
      if (e.project) {
        sortedpinned.push(e);
      }
    });
    let definedpinnedprojects=sortedpinned.length
    if (definedpinnedprojects < MAX_PINNED_PROJECTS) {
      setIsIconDisabled(true);
      const getPinProjectResponse = pinProjects({
        variables: {
          object: [
            {
              project_id: projectData?.project_id
            },
          ],
        },
      })
      getPinProjectResponse.then(
        (res) => {
          setIsPinnedClicked(!isPinnedClicked)
        },
        (err) => {
          if (err.message !== t("UNIQUENESS_VIOLATION")) {
            displayErrorSnackBar(t("FailedToPinProject"))
          }
        })
    } else {
      displayErrorSnackBar(t("MaxLimitReached"))
    }
  };

  /**
  * Function to close the Project Member dialog
  */
  const closeMemberDialog = () => {
    setOpenDialog(false)
  }

  /**
   * Displaying expert group popup
   */
  const handleGroups = (event, label, data) => {
    event.preventDefault();
    const selectedFirstStudy = studiesData?.study?.find((e) => (e.study_id === data?.selected_studies[0]));
    const selectedGroup = label;
    dispatch(
      loadProjectDetails({
        projectId: data?.project_id,
        groupName: selectedGroup,
        studyName: selectedFirstStudy?.short_name,
        projectName: data?.project_name,
        studies: studiesData?.study,
        projectStatus: data?.status,
        visibility: data?.visibility,
        shortName: data?.short_name,
        projectStage: data?.project_stage
      })
    );
    Navigate(`/${ROUTECONTANT.ProjectLanding}/${data?.project_id}`);
  };


  const tagEllipsis = (tagData) => {
    return tagData.length < CARD_TAG_MAX_LENGTH ? tagData : tagData.substr(0, CARD_TAG_MAX_LENGTH) + "..."
  }

  const closeEditProject = () => {
    setOpenEditProject(false);
    setOpenProjectInfo(false);
  }

  const dataPinnedProject = (data) => {
    return data?.pinned_projects !== undefined &&
                data?.pinned_projects.length === 0
  }

  const stateViewer = () => {
  return (applicationRoles &&
    applicationRoles[0]?.privileges.includes(
      ROLE_PRIVILEGES.EDIT_PROJECT
    )) || 
  (projectRoles &&
    projectRoles.map((e) => e.scope_id).includes(data.project_id));
  }

  return {
    overflowActive,
    projectTitleRef,
    unPinnningProject,
    pinningProject,
    open,
    setOpen,
    openPanel,
    anchorEl,
    setAnchorEl,
    openDialog,
    setOpenDialog,
    closeMemberDialog,
    tagEllipsis,
    isIconDisabled,
    openConfirmationDialog,
    setConfirmationDialog,
    handleArchiveUpdate,
    projectRoles,
    applicationRoles,
    openEditProject,
    closeEditProject,
    selectedProjectData,
    handleCreateProjectDialog,
    handleGroups,
    openDuplicateConfirmationDialog,
    setOpenDuplicateConfirmationDialog,
    roles,
    openProjectInfo,
    dataPinnedProject,
    stateViewer
  };
};

export default useProjectCard;

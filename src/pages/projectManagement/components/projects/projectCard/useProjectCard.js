import { EDIT_PROJECT, MEMBER, SUCCESS, DUPLICATE_PROJECT, ERROR, ACTIVE } from "../../../../../core/constants";
import { useTranslation } from 'react-i18next';
import { useState, useEffect } from "react";
import {
  PIN_PROJECTS,
  UNPIN_PROJECT,
  UPDATE_PROJECT_STATUS,
} from "../../../../../core/services/dataService/projects/mutations";
import { useMutation, useLazyQuery } from "@apollo/client";
import { CLICK_AWAY, ARCHIVED, ARCHIVE, UNARCHIVE } from "../../../../../core/constants";
import { MAX_PINNED_PROJECTS, CARD_TAG_MAX_LENGTH } from "../../../../../core/config";
import {
  GET_ALL_PROJECTS,
  GET_PINNED_PROJECTS,
  GET_PROJECT_DETAILS,
  SEARCH_PROJECTS
} from "../../../../../core/services/dataService/projects/queries";
import { useMsal } from "@azure/msal-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from 'react-router-dom';
import ROUTECONTANT from "../../../../../core/routeConstants";
import { getSelectedGroup } from "../../../../../core/utilities/misc";
import { setProjectIconClick } from "pages/workflowManagement/useWorkspaceManagementSlice";


const useProjectCard = ({ allProjectsRefetch, studiesData }) => {
  /**
   * State displaying popper Menu,
   */
  const Navigate = useNavigate();
  const { t } = useTranslation();
  const { instance } = useMsal();
  const [open, setOpen] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [openSnack, setOpenSnack] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [isIconDisabled, setIsIconDisabled] = useState(false);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [openDuplicateConfirmationDialog, setOpenDuplicateConfirmationDialog] = useState(false);
  const [projectRoles, setProjectRoles] = useState("");
  const [applicationRoles, setApplicationRoles] = useState("")
  const roles = useSelector((appSlice) => appSlice.appPrivileges);
  const [openEditProject, setOpenEditProject] = useState(false);
  const [getProjectDetails, { refetch }] = useLazyQuery(GET_PROJECT_DETAILS, { fetchPolicy: 'network-only' })
  const [selectedProjectData, setSelectedProjectData] = useState({});
  const [variant, setVariant] = useState("");
  const [snackMessage, setSnackMessage] = useState("");

  const dispatch = useDispatch()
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
  }, [])
  const openPanel = (item, data, isPinnedClicked, setIsPinnedClicked) => {
    /**
     *  to get the context menu unique id for popper placement
     */
    // setOpen([item.id]);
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
      handleArchiveUpdate();
    }
    else {
      if (item.id === UNARCHIVE) {
        updateProjectStatus({
          variables: {
            projectid: data.project_id,
            new_status: ACTIVE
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
        projectid: data?.project_id,
        new_status: ARCHIVED,
      }
    }).then(() => {
      setIsPinnedClicked(!isPinnedClicked)
    });
  }

  const handleCreateProjectDialog = (openEditProject, successEditProject = false) => {
    setOpenEditProject(openEditProject);
    if (successEditProject) {
      setVariant(SUCCESS);
      setSnackMessage(t("CreateProjectSuccesMessage"));
      setOpenSnack(true);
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
  const unPinnningProject = (projectData, isPinnedClicked, setIsPinnedClicked) => {
    const getUnPinProjectResponse = unPinProjects({
      variables: {
        userid: instance.getActiveAccount()?.idTokenClaims?.oid,
        projectid: projectData.project_id,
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
    if (pinnedProjectsData.pinned_project.length < MAX_PINNED_PROJECTS) {
      setIsIconDisabled(true);
      const getPinProjectResponse = pinProjects({
        variables: {
          object: [
            {
              project_id: projectData.project_id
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
            setSnackMessage(t("FailedToPinProject"));
            setVariant(ERROR);
            setOpenSnack(true);
          }
        })
    } else {
      setSnackMessage(t("MaxLimitReached"));
      setVariant(ERROR);
      setOpenSnack(true);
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
  const handleGroups = (label, data) => {
    const selectedFirstStudy = studiesData?.study?.find((e) => (e.study_id === data?.selected_studies[0]))
    const baseURL = `/${ROUTECONTANT.WORKSPACE}/${data?.project_id}`;
    const selectedGroup = getSelectedGroup(label);
    Navigate({ pathname: `${baseURL}/${selectedGroup}/${selectedFirstStudy?.short_name}` })
  };

  /**
   * Handling Snackbar Popup
   */
  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  const tagEllipsis = (tagData) => {
    return tagData.length < CARD_TAG_MAX_LENGTH ? tagData : tagData.substr(0, CARD_TAG_MAX_LENGTH) + "..."
  }

  const closeEditProject = () => {
    setOpenEditProject(false);
  }

  return {

    unPinnningProject,
    pinningProject,
    open,
    setOpen,
    openPanel,
    anchorEl,
    setAnchorEl,
    handleSnackClose,
    openSnack,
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
    variant,
    snackMessage,
    handleGroups,
    openDuplicateConfirmationDialog,
    setOpenDuplicateConfirmationDialog,
    setOpenSnack,
    setVariant,
    setSnackMessage
  };
};

export default useProjectCard;

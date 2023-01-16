import { INFO, MEMBER } from "../../../../../core/constants";
import { useTranslation } from 'react-i18next';
import { useQuery } from "@apollo/client";
import { useState, useEffect } from "react";
import {
  PIN_PROJECTS,
  UNPIN_PROJECT,
  UPDATE_PROJECT_STATUS
} from "../../../../../core/services/dataService/projects/mutations";
import { useMutation } from "@apollo/client";
import { CLICK_AWAY, ARCHIVED, ARCHIVE, UNARCHIVE } from "../../../../../core/constants";
import { MAX_PINNED_PROJECTS, CARD_TAG_MAX_LENGTH } from "../../../../../core/config";
import {
  GET_ALL_PROJECTS,
  GET_PINNED_PROJECTS,
  SEARCH_PROJECTS
} from "../../../../../core/services/dataService/projects/queries";
import { useMsal } from "@azure/msal-react";
import { useSelector } from "react-redux";
import { useNavigate, createSearchParams } from 'react-router-dom';
import ROUTECONTANT from "../../../../../core/routeConstants";
import { EXECUTION_GROUP, TENDER_GROUP, EXPORT_GROUP } from "../../../../../core/constants";
const useProjectCard = () => {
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
  const [ellipsisDisplay, setEllipsisDisplay] = useState(false);
  const [isIconDisabled, setIsIconDisabled] = useState(false);
  const [openPinSnack, setOpenPinSnack] = useState(false);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [projectRoles, setProjectRoles] = useState("");
  const [applicationRoles, setApplicationRoles] = useState("")
  const roles = useSelector((appSlice) => appSlice.appPrivileges);
  const [keepOpened, setkeepOpened] = useState(true);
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
    const ancho = document.getElementById(
      `${data.project_name}-children-container`
    );
    setOpen([item.id]);
    setAnchorEl(item.id === INFO ? ancho : null);
    setOpenDialog(item.id === MEMBER ? true : null)

    if (item.id === ARCHIVE) {
      setConfirmationDialog(true);
      handleArchiveUpdate();
    }
    else {
      if (item.id === UNARCHIVE) {
        updateProjectStatus({
          variables: {
            projectid: data.project_id,
            new_status: data.previous_status
          }
        }).then(() => {
          setIsPinnedClicked(!isPinnedClicked)
        });
        setkeepOpened(false)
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
          if (err.message !== t("UNIQUENESS_VIOLATION"))
            setOpenPinSnack(true)
        })
    } else {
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
  const handleGropus = (label, data) => {
    if(label === EXPORT_GROUP){
      Navigate({ pathname: `/${ROUTECONTANT.WORKSPACE}`, search: createSearchParams({ type: "Expert Group", projectId: data?.project_id }).toString() })
    }
    if(label === TENDER_GROUP){
      Navigate({ pathname: `/${ROUTECONTANT.WORKSPACE}`, search: createSearchParams({ type: "Tender", projectId: data?.project_id }).toString() })
    }
    if(label === EXECUTION_GROUP){
      Navigate({ pathname: `/${ROUTECONTANT.WORKSPACE}`, search: createSearchParams({ type: "Execution", projectId: data?.project_id }).toString() })
    }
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

  const handlePinSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenPinSnack(false);
  };

  const mouseEnteringCard = () => {
    setEllipsisDisplay(true)
  }

  const mouseLeavingCard = () => {
    setAnchorEl(null);
    setEllipsisDisplay(false)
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
    ellipsisDisplay,
    mouseEnteringCard,
    mouseLeavingCard,
    isIconDisabled,
    openConfirmationDialog,
    setConfirmationDialog,
    handleArchiveUpdate,
    openPinSnack,
    handlePinSnackClose,
    projectRoles,
    applicationRoles,
    keepOpened,
    handleGropus
  };
};

export default useProjectCard;

import { INFO, MEMBER } from "../../../../../core/constants";

import React, { useState, useRef, useEffect } from "react";
import {
  PIN_PROJECTS,
  UNPIN_PROJECT,
  UPDATE_PROJECT_STATUS,
} from "../../../../../core/services/dataService/projects/mutations";
import { useMutation } from "@apollo/client";
import { CLICK_AWAY, ON_HOLD_ID, ON_HOLD, ARCHIVED, RESUME, ARCHIVE, UNARCHIVE } from "../../../../../core/constants";
import { MAX_PINNED_PROJECTS, CARD_TAG_MAX_LENGTH } from "../../../../../core/config";
import {
  GET_ALL_PROJECTS,
  GET_PINNED_PROJECTS,
  SEARCH_PROJECTS
} from "../../../../../core/services/dataService/projects/queries";
import { useMsal } from "@azure/msal-react";

const useProjectCard = () => {
  /**
   * State displaying popper Menu,
   */
  const { instance } = useMsal();
  const [open, setOpen] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [openSnack, setOpenSnack] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [ellipsisDisplay, setEllipsisDisplay] = useState(false);
  const [isIconDisabled, setIsIconDisabled] = useState(false);
  const [openPinSnack, setOpenPinSnack] = useState(false);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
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
    ]})
  
  const openPanel = (item, data) => {
    /**
     *  to get the context menu unique id for popper placement
     */
    const ancho = document.getElementById(
      `${data.project_name}-children-container`
    );
    setOpen([item.id]);
    setAnchorEl(item.id === INFO ? ancho : null);
    setOpenDialog(item.id === MEMBER ? true : null)

    if(item.id === ON_HOLD_ID) {
      updateProjectStatus({
        variables: {
          projectid: data.project_id,
          projectstatus: ON_HOLD,
          change_type: "update"
        }
      });
    }
    if(item.id === RESUME) {
      updateProjectStatus({
        variables: {
          projectid: data.project_id,
          projectstatus: "",
          change_type: "rollback"
        }
      });
    }
    if(item.id === ARCHIVE) {
      setConfirmationDialog(true);
      handleArchiveUpdate();
    }
    if(item.id === UNARCHIVE) {
      updateProjectStatus({
        variables: {
          projectid: data.project_id,
          projectstatus: "",
          change_type: "rollback"
        }
      });
    }
  };

  const handleArchiveUpdate = (data) => {
    updateProjectStatus({
      variables: {
        projectid: data.project_id,
        projectstatus: ARCHIVED,
        change_type: "update"
      }
    });  }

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
        variables:{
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
        variables:{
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
  const unPinnningProject = (projectData, refetchSearchProjects) => {
    const getUnPinProjectResponse = unPinProjects({
      variables: {
        userid: instance.getActiveAccount()?.idTokenClaims?.oid,
        projectid: projectData.project_id,
      },
    });
    getUnPinProjectResponse.then((res)=>{
      refetchSearchProjects()
    })
  };

  /**
   * pinning the Project
   */

  const pinningProject = (projectData, pinnedProjectsData,refetchSearchProjects) => {
    if (pinnedProjectsData.pinned_project.length < MAX_PINNED_PROJECTS) {
      setIsIconDisabled(true);
      const getPinProjectResponse = pinProjects({
        variables: {
          object: [
            {
              project_id: projectData.project_id,
              user_id: instance.getActiveAccount()?.idTokenClaims?.oid,
            },
          ],
        },
      })
      getPinProjectResponse.then(
        (res)=>{
          refetchSearchProjects()
        },
        (err)=>{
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
  const goToExpertGroup = (data) => {
    alert(`Workspaces not implemented yet`);
  };

  /**
   * Displaying tender group popup
   */
  const goToTender = (data) => {
    alert(`Workspaces not implemented yet`);
  };

  /**
   * Displaying goToExecution popup
   */
  const goToExecution = (data) => {
    alert(`Workspaces not implemented yet`);
  };

  /**
   * Handling Snackbar Popup
   */
  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  const tagEllipsis = (tagData) => {
    return tagData.length < CARD_TAG_MAX_LENGTH ? tagData : tagData.substr(0,CARD_TAG_MAX_LENGTH) + "..."
  }

  const handlePinSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenPinSnack(false);
  };

  const mouseEnteringCard = () => {
    setEllipsisDisplay(true)
  }

  const mouseLeavingCard = () => {
    setEllipsisDisplay(false)
  }
  return {
    unPinnningProject,
    pinningProject,
    goToExpertGroup,
    goToTender,
    goToExecution,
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
    handlePinSnackClose
  };
};

export default useProjectCard;

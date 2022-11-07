import React, { useState } from "react";
import {
  PIN_PROJECTS,
  UNPIN_PROJECT,
} from "../../../../../core/services/dataService/projects/mutations";
import { useMutation } from "@apollo/client";
import useProjectGridView from "./../useProjects";
import { CLICK_AWAY } from "../../../../../core/constants";
import { MAX_PINNED_PROJECTS } from "../../../../../core/config";
import {
  GET_ALL_PROJECTS,
  GET_PINNED_PROJECTS,
} from "../../../../../core/services/dataService/projects/queries";

const useProjectCard = () => {
  const [checking, setChecking] = useState(true);
  const [openSnack, setOpenSnack] = useState(false);
  const { projectsList, fetchMoreData, hasMore, pinnedProjectsData } =
    useProjectGridView();

  const [pinProjects] = useMutation(PIN_PROJECTS, {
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
          filter_offset: 0,
        },
      },
      {
        query: GET_PINNED_PROJECTS,
        variables: {
          userid: "4b1bb068-f4ad-4fc4-8a36-086a928ae466",
        },
      },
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
          filter_offset: 0,
        },
      },
      {
        query: GET_PINNED_PROJECTS,
        variables: {
          userid: "4b1bb068-f4ad-4fc4-8a36-086a928ae466",
        },
      },
    ],
  });

  /**
   * unpinning the Project
   */
  const unPinnningProject = (projectData) => {
    const getUnPinProjectResponse = unPinProjects({
      variables: {
        userid: "4b1bb068-f4ad-4fc4-8a36-086a928ae466",
        projectid: projectData.project_id,
      },
    });
    getUnPinProjectResponse.then(
      (res) => {
        console.log("Success", res);
      },
      (err) => {
        console.log("fail", err);
      }
    );
  };

  /**
   * pinning the Project
   */
  const pinningProject = (projectData) => {
    if (pinnedProjectsData.pinned_project.length < MAX_PINNED_PROJECTS) {
      const getPinProjectResponse = pinProjects({
        variables: {
          object: [
            {
              project_id: projectData.project_id,
              user_id: "4b1bb068-f4ad-4fc4-8a36-086a928ae466",
            },
          ],
        },
      });
      getPinProjectResponse.then(
        (res) => {
          // console.log("Success", res);
          setChecking(!checking);
        },
        (err) => {
          console.log("fail", err);
        }
      );
    } else {
      setOpenSnack(true);
    }
  };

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

  return {
    unPinnningProject,
    pinningProject,
    goToExpertGroup,
    goToTender,
    goToExecution,
    handleSnackClose,
    openSnack,
    checking,
  };
};

export default useProjectCard;

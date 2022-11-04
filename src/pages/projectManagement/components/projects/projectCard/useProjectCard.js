import React, { useState } from "react";
import {
  PIN_PROJECTS,
  UNPIN_PROJECT,
} from "../../../../../core/services/dataService/projects/mutations";
import { useMutation } from "@apollo/client";
import useProjectGridView from "./../useProjects";
import { CLICK_AWAY } from "../../../../../core/constants";
import { MAX_PINNED_PROJECTS } from "../../../../../core/config";
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useProjectCard = () => {
  const [pinProjects] = useMutation(PIN_PROJECTS);
  const [unPinProjects] = useMutation(UNPIN_PROJECT);
  const [openSnack, setOpenSnack] = useState(false);
  const { projectsList, fetchMoreData, hasMore, data, loading, error } =
    useProjectGridView();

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
        window.location.reload();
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
    if (data.pinned_project.length < MAX_PINNED_PROJECTS) {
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
          window.location.reload();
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
  };
};

export default useProjectCard;

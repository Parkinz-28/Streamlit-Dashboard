import { useState, useEffect, useRef } from "react";
import { useTranslation } from 'react-i18next';
import { useMutation, useLazyQuery } from "@apollo/client";
import { useNavigate } from 'react-router-dom';
import { useMsal } from "@azure/msal-react";
import { useSelector } from "react-redux";

import {
  PIN_PROJECTS,
  UNPIN_PROJECT,
  UPDATE_PROJECT_STATUS,
} from "@core/services/dataService/projects/mutations";
import { EDIT_PROJECT, PROJECT_INFO, DUPLICATE_PROJECT, ACTIVE, ARCHIVED, ARCHIVE, UNARCHIVE } from "@core/constants";
import {
  GET_PROJECT_DETAILS
} from "@core/services/dataService/projects/queries";
import ROUTECONSTANT from "@core/routeConstants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import useConfirmationService from "@core/utilities/useConfirmationService";

const useProjectCard = () => {
  /**
   * State displaying popper Menu,
  */
  const { displayAlertConfirmation } = useConfirmationService();
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const Navigate = useNavigate();
  const { t } = useTranslation();
  const { instance } = useMsal();
  const [open] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [openDuplicateConfirmationDialog, setOpenDuplicateConfirmationDialog] = useState(false);
  const roles = useSelector((appSlice) => appSlice.appPrivileges);
  const [openEditProject, setOpenEditProject] = useState(false);
  const [openProjectInfo, setOpenProjectInfo] = useState(false);
  const [getProjectDetails, { refetch }] = useLazyQuery(GET_PROJECT_DETAILS, { fetchPolicy: 'network-only' })
  const [selectedProjectData, setSelectedProjectData] = useState({});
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
  
  const [updateProjectStatus] = useMutation(UPDATE_PROJECT_STATUS)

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

    if (item.id === DUPLICATE_PROJECT) {
      setOpenDuplicateConfirmationDialog(true);
    }
    if (item.id === ARCHIVE) {
      displayAlertConfirmation({titleId: "ArchiveConfirmationTitle", submitButtonText: "Archive", message:"ArchiveConfirmationMsg", onSubmitCallBackFn:() => { handleArchiveUpdate(data, isPinnedClicked, setIsPinnedClicked);} })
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
    });
  }

  const handleCreateProjectDialog = (openEditProject, successEditProject = false) => {
    setOpenEditProject(openEditProject);
    setOpenProjectInfo(openEditProject);
    if (successEditProject) {
      displaySuccessSnackBar(t("CreateProjectSuccesMessage"))
    }
  };

  const [pinProjects] = useMutation(PIN_PROJECTS);

  const [unPinProjects] = useMutation(UNPIN_PROJECT);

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
  const pinningProject = (projectData, isPinnedClicked, setIsPinnedClicked) => {
    const getPinProjectResponse = pinProjects({
      variables: {
        projectid: projectData?.project_id
      },
    })
    getPinProjectResponse.then(
      (res) => {
        setIsPinnedClicked(!isPinnedClicked)
      },
      (err) => {
        if (err.message === t("MaxLimitReached")) {
          displayErrorSnackBar(t("MaxLimitReached"))
        } else {
          displayErrorSnackBar(t("FailedToPinProject"))
        }
      })
  };

  /**
   * Displaying expert group popup
   */
  const handleGroups = (event, label, data) => {
    Navigate(`/${ROUTECONSTANT.ProjectLanding}/${data?.project_id}`);
  };

  const dataPinnedProject = (data) => {
    return data?.pinned_projects !== undefined &&
                data?.pinned_projects.length === 0
  }

  return {
    overflowActive,
    projectTitleRef,
    unPinnningProject,
    pinningProject,
    open,
    openPanel,
    anchorEl,
    setAnchorEl,
    openEditProject,
    selectedProjectData,
    handleCreateProjectDialog,
    handleGroups,
    openDuplicateConfirmationDialog,
    setOpenDuplicateConfirmationDialog,
    roles,
    openProjectInfo,
    dataPinnedProject,
  };
};

export default useProjectCard;

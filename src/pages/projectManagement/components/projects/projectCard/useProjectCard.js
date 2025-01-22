import { useState, useEffect, useRef } from "react";
import { useTranslation } from 'react-i18next';
import { useMutation, useLazyQuery } from "@apollo/client";
import { useNavigate } from 'react-router-dom';
import { useMsal } from "@azure/msal-react";
import { useSelector, useDispatch } from "react-redux";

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
import {toggleProjectPinned} from '../../../projectManagementSlice'


const useProjectCard = ({data, onProjectArchiveOrUnarchive }) => {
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
  const dispatch = useDispatch();

  // Checking project is pinned or not from list of pinned project list from redux store
  const isProjectPinned = useSelector((state) => state.projectDetailsSaveInfo.pinnedProjects[data.project_id]);
  useEffect(() => {
    if (isOverflowActive(projectTitleRef.current)) {
      setOverflowActive(true);
      return;
    }
    setOverflowActive(false);
  }, [isOverflowActive]);
  
  const [updateProjectStatus] = useMutation(UPDATE_PROJECT_STATUS)

  const openPanel = ( event, item, data ) => {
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
      displayAlertConfirmation({titleId: "Projects.ArchiveConfirmationTitle", submitButtonText: "Projects.Archive", message:"Projects.ArchiveConfirmationMsg", onSubmitCallBackFn:() => { handleArchiveUpdate(data);} })
    }
    else {
      if (item.id === UNARCHIVE) {
        updateProjectStatus({
          variables: {
            projectId: data.project_id,
            newStatus: ACTIVE
          }
        }).then(() => {
          dispatch(toggleProjectPinned({ project: data, pin: false }));
          onProjectArchiveOrUnarchive()
        });
      }
    }
  };

  const handleArchiveUpdate = (data) => {
    updateProjectStatus({
      variables: {
        projectId: data?.project_id,
        newStatus: ARCHIVED,
      }
    }).then(() => {
      dispatch(toggleProjectPinned({ project: data, pin: false }));
      onProjectArchiveOrUnarchive()
    });
  }

  const handleCreateProjectDialog = (openEditProject, successEditProject = false) => {
    setOpenEditProject(openEditProject);
    setOpenProjectInfo(openEditProject);
    if (successEditProject) {
      displaySuccessSnackBar(t("SnackBar.CreateProjectSuccesMessage"))
    }
  };

  const [pinProjects, { loading: pinLoading }] = useMutation(PIN_PROJECTS);

  const [unPinProjects, { loading: unPinLoading }] = useMutation(UNPIN_PROJECT);

  /**
   * unpinning the Project
   */
  const unPinProject = (event, projectData) => {
    if (!pinLoading && !unPinLoading) {
      event.stopPropagation();
      unPinProjects({
        variables: {
          userid: instance.getActiveAccount()?.idTokenClaims?.oid,
          projectid: projectData?.project_id,
        },
      }).then(() => {
        dispatch(toggleProjectPinned({ project: projectData, pin: false }));
      },
        (err) => {
          displayErrorSnackBar(t("SnackBar.FailedToUnPinProject"))
        }
      )
    }
  };

  /**
   * pinning the Project
   */
  const pinProject = (projectData) => {
    if (!pinLoading && !unPinLoading) {
      pinProjects({
        variables: {
          projectid: projectData?.project_id
        },
      }).then(
        () => {
          dispatch(toggleProjectPinned({ project: projectData, pin: true }))
        },
        (err) => {
          if (err.message === t("Projects.MaxLimitReached")) {
            displayErrorSnackBar(t("Projects.MaxLimitReached"))
          } else {
            displayErrorSnackBar(t("SnackBar.FailedToPinProject"))
          }
        })
    }
  };

  /**
   * Displaying expert group popup
   */
  const handleGroups = (event, label, data) => {
    Navigate(`/${ROUTECONSTANT.ProjectLanding}/${data?.project_id}`);
  };



  return {
    overflowActive,
    projectTitleRef,
    unPinProject,
    pinProject,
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
    isProjectPinned,
    pinLoading,
    unPinLoading
  };
};

export default useProjectCard;

import { useEffect, useState } from "react";
import { useNavigate, useLocation } from 'react-router-dom';
import { useMsal } from "@azure/msal-react";
import { useSelector, useDispatch } from 'react-redux';
import { useLazyQuery, useQuery, useSubscription } from "@apollo/client";
import { useTranslation } from "react-i18next";

import ROUTECONTANT from "@core/routeConstants";
import { handleLogout } from "@core/services/authService/authService";
import { setProjectIconClick, setAllVersions, setHomeButtonClicked, setOutdatePopup, setOutdatedPopupStatus, setWorkspaceUsedBy, resetButtons } from "@pages/workflowManagement/workspaceManagementSlice";
import { GET_PROJECT_SELECTED_STUDIES, GET_PROJECT_NAME } from "@core/services/dataService/workSpace/queries";
import { EVENTS, SESSION_EXPIRY_DURATION, IS_LOGGED_IN, SELECTED_VERSION, NO_STORAGE_VERSION } from "@core/constants";
import { minutesDiff } from "@core/utilities/dateFormatUtilities";
import { setLogOutState } from "@app/appSlice";
import { displayTemplates } from '@components/predefinedTemplates/store/predefinedTemplatesSlice';
import { updateIsPublished, setSelectedNodeDetails } from "@pages/workflowManagement/components/store/workspaceSlice";
import useReduxSideEffects from "@core/utilities/reduxSideEffects";
import { GET_UPDATED_BANNER_SETTINGS } from "@core/services/dataService/workSpace/subscription";
import { setBannerDetails } from "@app/appSlice";

const useAppBar = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const Navigate = useNavigate();
  const { instance } = useMsal();
  const userDetails = instance?.getActiveAccount();
  const userNameInfo = userDetails?.name?.split(' ');
  const given_name = userNameInfo && userNameInfo[0] ? userNameInfo[0] : "";
  const family_name = userNameInfo && userNameInfo[1] ? userNameInfo[1] : "";
  const value = { user_id: userDetails?.idTokenClaims?.oid, given_name: given_name, family_name: family_name };
  const userInfo = { 'value': value, 'name': userDetails?.name, 'userName': userDetails?.username }
  const [anchorEl, setAnchorEl] = useState(null);
  const [projectNavColor, setProjectNavColor] = useState(false);
  const [updatedBannerDetails, setUpdatedBannerDetails] = useState()

  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  let param = location.pathname.split('/');
  const isWorkspacePage = param[1] === ROUTECONTANT.WORKSPACE ? true : false
  const [getProjectNameInWorkspace] = useLazyQuery(GET_PROJECT_NAME, { fetchPolicy: 'no-cache' })
  const dispatch = useDispatch();
  const [projectDetail, setProjectDetail] = useState();
  const [openCloseConfirmationDialog, setOpenCloseConfirmationDialog] = useState(false);
  const isDirty = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.IsInputDirty);
  const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
  const { data: selectedStudies, loading: studiesLoading } = useQuery(GET_PROJECT_SELECTED_STUDIES, {
    variables: {
      project_id: param[2]
    }
  });
  const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);
  const projectInfo = useSelector(
    (state) => state.workspaceStore.selectedProject
  );

  useSubscription(GET_UPDATED_BANNER_SETTINGS, {
    onData: (result) => {
      setUpdatedBannerDetails(result?.data?.data?.banner[0]);
      dispatch(setBannerDetails(result?.data?.data?.banner[0]))
    }
  });

  let currentTime = new Date();
  let logOutTimer = currentTime;
  const resetTimer = () => {
    currentTime = new Date();
    logOutTimer = new Date();
  }

  EVENTS.forEach(function (name) {
    document.addEventListener(name, resetTimer, true);
  });

  setInterval(() => {
    currentTime = new Date();
    if (minutesDiff(currentTime, logOutTimer) >= SESSION_EXPIRY_DURATION) {
      dispatch(setLogOutState(true))
      onLogout();
    }
  }, 1000);
  /**
   * Redirect to home page
   */

  const onHome = () => {
    setProjectNavColor(true);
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
      dispatch(setSelectedNodeDetails({}));
      sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION);
    }
    document.title = t('Gridstar');
  };

  useEffect(() => {
    let param = location.pathname.split('/');
    if (param[1] === ROUTECONTANT.PROJECT || param[1] === '') {
      setProjectNavColor(true);
    }
  }, [projectNavColor]);
  useReduxSideEffects();

  const projectId = param[2]
  useEffect(() => {
    setProjectDetail();
    if (selectedStudies && !studiesLoading) {
      const id = []
      selectedStudies?.project[0]?.selected_studies?.forEach((data) => {
        selectedStudies?.study?.forEach((studyData, index) => {
          if (data === studyData.study_id) {
            id.push(studyData.study_id);
          }
        })
      });

      getProjectNameInWorkspace({
        variables: {
          project_id: projectId
        }
      },
        {
          fetchPolicy: 'network-only'
        }).then((res) => {
          if (res) {
            setProjectDetail(res?.data?.project[0]);
          }
        });
    }

  }, [studiesLoading, selectedStudies]);
  useEffect(() => {
    if (projectDetail?.project_name || param[1] === ROUTECONTANT.WORKSPACE) {
      document.title = `${t('Gridstar')} - ${projectDetail?.project_name}`
    }
    dispatch(setWorkspaceUsedBy(value));
  }, [projectDetail?.project_name]);

  // useEffect to dispatch setLogOutState as false i.e.,isLoggingOutInfo(state) 
  useEffect(() => {
    if (!openCloseConfirmationDialog) {
      dispatch(setLogOutState(false));
    }
  }, [openCloseConfirmationDialog])
  /**
   * Redirect to study managment page
   */
  const onStudy = () => {
    setProjectNavColor(false);
    Navigate(`/${ROUTECONTANT.STUDY}`);
  }

  // function to handle dirty check on click of Logout button
  const redirectToLogout = () => {
    if (!workSpaceSliceInfo.isWorkSpaceSavedOrNot || isDirty) {
      setAnchorEl(null);
      setOpenCloseConfirmationDialog(true);
      dispatch(setLogOutState(true));
    }
    else {
      onLogout()
    }
  }
  const onLogout = () => {
    handleLogout(instance);
    Navigate(`/${ROUTECONTANT.LOGIN}`);
    localStorage.removeItem(IS_LOGGED_IN);
  }

  const onProfile = (event) => {
    setAnchorEl(event.currentTarget);
  };

  /**
   * Redirect to Role Management page
   */
  const onRoleNavigate = () => {
    setProjectNavColor(false);
    Navigate(`/${ROUTECONTANT.ROLE}`)
  };
  return { redirectToLogout, openCloseConfirmationDialog, setOpenCloseConfirmationDialog, anchorEl, isWorkspacePage, projectNavColor, onHome, onStudy, onProfile, onLogout, setAnchorEl, setProjectNavColor, onRoleNavigate, userInfo, projectDetail, projectInfo, updatedBannerDetails }
};

export default useAppBar;

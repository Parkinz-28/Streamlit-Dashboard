import { useEffect, useState } from "react";
import { useNavigate, useLocation } from 'react-router-dom';
import { useMsal } from "@azure/msal-react";
import { useSelector, useDispatch } from 'react-redux';
import { useLazyQuery, useSubscription } from "@apollo/client";
import { useTranslation } from "react-i18next";

import useConfirmationService from "@core/utilities/useConfirmationService";
import ROUTECONSTANT from "@core/routeConstants";
import { handleLogout } from "@core/services/authService/authService";
import { setWorkspaceId, setInvalidTaskDuplicateNodes, setProjectIconClick, setAllVersions, setHomeButtonClicked, setOutdatePopup, setOutdatedPopupStatus, setWorkspaceUsedBy, resetButtons, onHomeClicked } from "@pages/workflowManagement/workspaceManagementSlice";
import { GET_PROJECT_NAME } from "@core/services/dataService/workSpace/queries";
import { ROLE_CHANGE_MESSAGE, ROLE_REMOVE_MESSAGE, EVENTS, SESSION_EXPIRY_DURATION, SELECTED_VERSION, NO_STORAGE_VERSION, IS_LOGGED_IN } from "@core/constants";
import { minutesDiff } from "@core/utilities/dateFormatUtilities";
import { displayTemplates } from '@components/predefinedTemplates/store/predefinedTemplatesSlice';
import { updateIsPublished, setSelectedNodeDetails, controlPanelClose, setControlPanelDirty, setBannerPageDirty } from "@pages/workflowManagement/components/store/workspaceSlice";
import { setAggregatorPanelDirty } from '@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice';
import useReduxSideEffects from "@core/utilities/reduxSideEffects";
import { GET_UPDATED_BANNER_SETTINGS, GET_CONTROL_PERMISSIONS } from "@core/services/dataService/workSpace/subscription";
import { setBannerDetails } from "@app/appSlice";
import { loadPermissions, resetAppRoleFlag, resetProjectRoleFlag } from "./store/permissionsSlice";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { createSelector } from "@reduxjs/toolkit";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import { AccessData } from "@core/controlAccessIds";

const useAppBar = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const Navigate = useNavigate();
  const { instance } = useMsal();
  const { displayDefaultConfirmation } = useConfirmationService();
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
  const isWorkspacePage = param[1] === ROUTECONSTANT.WORKSPACE ? true : false
  const [getProjectNameInWorkspace] = useLazyQuery(GET_PROJECT_NAME, { fetchPolicy: 'no-cache' })
  const dispatch = useDispatch();
  const [projectDetail, setProjectDetail] = useState();
  const isDirty = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.IsInputDirty);
  const isBannerDirty = useSelector((state) => state.workspaceStore.IsBannerSettingDirty);
  const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
  const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);
  const projectInfo = useSelector(
    (state) => state.workspaceStore.selectedProject
  );
  const permissionsStoreDetails = createSelector((state)=>state.permissionsStore ,(store)=>({
    isAppRoleChanged: store.isAppRoleChanged,
    isProjectRoleChanged: store.isProjectRoleChanged, 
    projectRole: store.projectRole 
}));
  const dirtyMessageToDisplay = isBannerDirty ? "OnCancelConfimationMessage" : "WorkspaceDirtyWarningMsg"
  const { isAppRoleChanged, isProjectRoleChanged, projectRole } = useSelector(permissionsStoreDetails);
  const { displaySuccessSnackBar } = useSnackBarService();
  const { getControlPermissionWithoutContextOutdated }=useControlPermissionService();
  const hasAccessPermissionTemplateBtn = getControlPermissionWithoutContextOutdated(AccessData.templateManagementBtn.accessId);
  const hasAccessPermissionBannerSettingsBtn = getControlPermissionWithoutContextOutdated(AccessData.bannerSettingsBtn.accessId); 

  useSubscription(GET_UPDATED_BANNER_SETTINGS, {
    onData: (result) => {
      setUpdatedBannerDetails(result?.data?.data?.banner[0]);
      dispatch(setBannerDetails(result?.data?.data?.banner[0]))
    }
  });

  
  useEffect(() => {
    let currentTime = new Date();
    let logOutTimer = currentTime;
    const resetTimer = () => {
      currentTime = new Date();
      logOutTimer = new Date();
    };

    EVENTS.forEach(function (name) {
      document.addEventListener(name, resetTimer, true);
    });
   const intervalId = setInterval(() => {
      currentTime = new Date();
      if (minutesDiff(currentTime, logOutTimer) >= SESSION_EXPIRY_DURATION) {
        onLogout();
      }
    }, 1000);
    return ()=>{
      clearInterval(intervalId);
      EVENTS.forEach((name)=>{
        document.removeEventListener(name, resetTimer, true);
      })
    }
  }, []);
  /**
   * Redirect to home page
   */
  const onHome = () => {
    dispatch(setInvalidTaskDuplicateNodes([]));
    setProjectNavColor(true);
    dispatch(setProjectIconClick(true));
    dispatch(setHomeButtonClicked(true));
    if (workSpaceSliceInfo?.majorVersion !== null || workSpaceSliceInfo?.majorVersion?.length !== undefined) {
      dispatch(displayTemplates(false));
    }
    if ((isDirty || isAggregatorPanelDirty || isBannerDirty) && !outdatedPopup) {
      return displayDefaultConfirmation({ message: dirtyMessageToDisplay, onSubmitCallBackFn: () => { handleConfirmationWindow()}});
    } else {
      Navigate(`/${ROUTECONSTANT.PROJECT}`)
      dispatch(setAllVersions([]));
      dispatch(setOutdatePopup(false));
      dispatch(setOutdatedPopupStatus(false));
      dispatch(updateIsPublished(false));
      dispatch(resetButtons());
      dispatch(setSelectedNodeDetails({}));
      sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION);
      dispatch(setWorkspaceId(null));
    }
    document.title = t('Gridstar');
  };

  const handleConfirmationWindow = () => {
    dispatch(controlPanelClose()); 
    dispatch(setControlPanelDirty(false));
    dispatch(setAggregatorPanelDirty(false));
    dispatch(setBannerPageDirty(false));
    Navigate(`/${ROUTECONSTANT.PROJECT}`)  
    dispatch(setWorkspaceId(null));
  }
  
  useEffect(() => {
    if(workSpaceSliceInfo.isHomeButtonClicked){
       onHome();
       dispatch(onHomeClicked(false));
    }
  }, [workSpaceSliceInfo.isHomeButtonClicked]);

  useEffect(() => {
    let param = location.pathname.split('/');
    if (param[1] === ROUTECONSTANT.PROJECT || param[1] === '') {
      setProjectNavColor(true);
    }
  }, [projectNavColor]);
  useReduxSideEffects();

  const projectId = param[2]

  useSubscription(GET_CONTROL_PERMISSIONS,{
    variables: { projectid: projectId || null },
    onData: (result) => {
      const data = result?.data?.data?.fn_get_ui_permissions[0];
      console.log('SubscriptionData:',data);
      dispatch(loadPermissions({...data, projectId: projectId}))
    }
  }); 

  useEffect(() => {
    if(isAppRoleChanged){
      displaySuccessSnackBar(ROLE_CHANGE_MESSAGE)
      dispatch(resetAppRoleFlag())
      Navigate(`/`)
    }
    else if(isProjectRoleChanged){
      dispatch(resetProjectRoleFlag())
      if(projectRole===null){
        displaySuccessSnackBar(ROLE_REMOVE_MESSAGE)
        Navigate(`/`)
      }else{
        displaySuccessSnackBar(ROLE_CHANGE_MESSAGE)
      }
    }
 }, [isAppRoleChanged,isProjectRoleChanged]);

  useEffect(() => {
    if (projectId !== undefined) {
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

  }, [projectId]);
  
  useEffect(() => {
    if (projectDetail?.project_name || param[1] === ROUTECONSTANT.WORKSPACE) {
      document.title = `${t('Gridstar')} - ${projectDetail?.project_name}`
    }
    dispatch(setWorkspaceUsedBy(value));
  }, [projectDetail?.project_name]);

  // function to handle dirty check on click of Logout button
  const redirectToLogout = () => {
    if (isDirty || isAggregatorPanelDirty || isBannerDirty) {
      setAnchorEl(null);
      displayDefaultConfirmation({ message: "OnCancelConfimationMessage", onSubmitCallBackFn:() => { onLogout();} })
    }
    else {
      onLogout()
    }
  }
  const onLogout = () => {
    handleLogout(instance);
    localStorage.removeItem(IS_LOGGED_IN);
    Navigate(`/${ROUTECONSTANT.LOGIN}`);
  }

  const onProfile = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const navigateToTemplate = () => {
    if(isDirty || isAggregatorPanelDirty || isBannerDirty){
      return displayDefaultConfirmation({ message: dirtyMessageToDisplay, onSubmitCallBackFn: () => {
        Navigate(`/${ROUTECONSTANT.TEMPLATEPAGE}`);
        dispatch(controlPanelClose());
        dispatch(setControlPanelDirty(false));
        dispatch(setAggregatorPanelDirty(false));
        dispatch(setBannerPageDirty(false));
      }});
    }
    else {
      Navigate(`/${ROUTECONSTANT.TEMPLATEPAGE}`)
    }
  }

  const navigateToBannerDashboard = () => {
    Navigate(`/${ROUTECONSTANT.BannerSettings}`)
  }

  /**
   * Redirect to Role Management page
   */
  const onRoleNavigate = () => {
    setProjectNavColor(false);
    Navigate(`/${ROUTECONSTANT.ROLE}`)
  };
  return { redirectToLogout, anchorEl, isWorkspacePage, projectNavColor, onHome, onProfile, onLogout, setAnchorEl, setProjectNavColor, onRoleNavigate, userInfo, projectDetail, projectInfo, updatedBannerDetails, navigateToTemplate,
    hasAccessPermissionTemplateBtn, navigateToBannerDashboard, hasAccessPermissionBannerSettingsBtn
   }
};

export default useAppBar;

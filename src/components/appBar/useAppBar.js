import { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import ROUTECONTANT from "../../core/routeConstants";
import { handleLogout } from "../../core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

const useAppBar = () => {
  const location = useLocation();
  const Navigate = useNavigate();
  const { instance } = useMsal();
  const userDetails = instance.getActiveAccount();
  const userNameInfo = userDetails?.name.split(' ');
  const given_name = userNameInfo[0];
  const family_name = userNameInfo[1];
  const value = {user_id: userDetails?.idTokenClaims?.oid, given_name: given_name, family_name: family_name};
  const userInfo = {'value': value, 'name': userDetails?.name, 'userName': userDetails?.username }
  const [anchorEl, setAnchorEl] = useState(null);
  const [projectNavColor, setProjectNav] = useState(false);
  const getProjectName = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workspaceProjectName);
  let param = location.pathname.split('/');
  const isWorkspacePage = param[1] === ROUTECONTANT.WORKSPACE ? true : false
  /**
   * Redirect to home page
   */
  const onHome = () => {
    setProjectNav(true);
    Navigate(`/${ROUTECONTANT.PROJECT}`)
  };
  useEffect(() => {
    let param = location.pathname.split('/');
    if (param[1] === ROUTECONTANT.PROJECT || param[1] === '') {
      setProjectNav(true);
    }
  }, [projectNavColor]);


  /**
   * Redirect to study managment page
   */
  const onStudy = () => {
    setProjectNav(false);
    Navigate(`/${ROUTECONTANT.STUDY}`);
  }

  const onLogout = () => {
    handleLogout(instance);
    Navigate(`/${ROUTECONTANT.LOGIN}`);
  }

  const onProfile = (event) => {
    setAnchorEl(event.currentTarget);
  };

  /**
   * Redirect to Role Management page
   */
  const onRoleNavigate = () => {
    setProjectNav(false);
    Navigate(`/${ROUTECONTANT.ROLE}`)
  };
  return {anchorEl, getProjectName, isWorkspacePage, projectNavColor, onHome, onStudy, onProfile, onLogout, setAnchorEl, setProjectNav, onRoleNavigate, userInfo}
};

export default useAppBar;

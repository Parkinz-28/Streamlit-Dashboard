import { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import ROUTECONTANT from "../../core/routeConstants";
import { handleLogout } from "../../core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { useLocation } from 'react-router-dom';
import useProfilePic from "../profilePic/useProfilePic";
const useAppBar = () => {
  const location = useLocation();
  const Navigate = useNavigate();
  const { instance } = useMsal();
  const userDetails = instance.getActiveAccount();
  const value = { user_id: userDetails?.idTokenClaims?.oid }
  const data = { value };
  const { image } = useProfilePic(data);
  const userInfo = { 'name': userDetails?.name, 'userName': userDetails?.userName, 'image': image }
  const [anchorEl, setAnchorEl] = useState(null);
  const [projectNavColor, setProjectNav] = useState(false);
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
  }, []);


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


  return { anchorEl, projectNavColor, onHome, onStudy, onProfile, onLogout, setAnchorEl, setProjectNav, onRoleNavigate, userInfo }
};

export default useAppBar;

import { useState } from "react";
import { useNavigate } from 'react-router'
import ROUTECONTANT from "../../core/routeConstants";
import { handleLogout } from "../../core/services/authService/authService";
import { useMsal } from "@azure/msal-react";

const useAppBar = () => {
  const Navigate = useNavigate();
  const { instance } = useMsal();

  const [anchorEl, setAnchorEl] = useState(null);
  const [projectNavColor, setProjectNav] = useState(true);
  /**
   * Redirect to home page
   */
  const onHome = () => {
    setProjectNav(true);
    Navigate(`/${ROUTECONTANT.PROJECT}`)
  };

  /**
   * Redirect to study managment page
   */
  const onStudy = () => {
    setProjectNav(false);
    Navigate(`/${ROUTECONTANT.STUDY}`);
  }

  const onLogout = () => {
    handleLogout(instance);
  }

  const onProfile = (event) => {
    setAnchorEl(event.currentTarget);
  };


  return { anchorEl, projectNavColor, onHome, onStudy, onProfile, onLogout, setAnchorEl, setProjectNav }
};

export default useAppBar;

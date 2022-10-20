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
  const [studyNavColor, setStudyNav] = useState(false);
  /**
   * Redirect to home page
   */
  const onHome = () => {
    setStudyNav(false);
    setProjectNav(true);
    Navigate(`/${ROUTECONTANT.PROJECT}`)
  };

  /**
   * Redirect to study managment page
   */
  const onStudy = () => {
    setProjectNav(false);
    setStudyNav(true);
    Navigate(`/${ROUTECONTANT.STUDY}`);
  }

  const onLogout = () => {
    handleLogout(instance);
  }

  const onProfile = (event) => {
    setAnchorEl(event.currentTarget);
  };


  return { anchorEl, studyNavColor, projectNavColor, onHome, onStudy, onProfile, onLogout, setAnchorEl, setProjectNav, setStudyNav}
};

export default useAppBar;

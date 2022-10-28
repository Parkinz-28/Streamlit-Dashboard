import { useEffect, useState } from "react";
import { useNavigate } from 'react-router'
import ROUTECONTANT from "../../core/routeConstants";
import { handleLogout } from "../../core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { useLocation } from 'react-router-dom';

const useAppBar = () => {
  const location = useLocation();
  const Navigate = useNavigate();
  const { instance } = useMsal();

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
    let param =location.pathname.split('/');
    if(param[1] === ROUTECONTANT.PROJECT || param[1] === ''){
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
    setTimeout(() => {
      Navigate(`/${ROUTECONTANT.LOGIN}`);
    }, 100);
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


  return { anchorEl, projectNavColor, onHome, onStudy, onProfile, onLogout, setAnchorEl, setProjectNav, onRoleNavigate}
};

export default useAppBar;

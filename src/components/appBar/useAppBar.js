import { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import ROUTECONTANT from "../../core/routeConstants";
import { handleLogout } from "../../core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { useLocation } from 'react-router-dom';
import { GET_USER_ROLE_PRIVILEGES } from "../../core/services/dataService/role/queries";
import { useQuery } from "@apollo/client";
import { useDispatch } from 'react-redux';
import { setPrivileges } from "./appSlice";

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


  const { data, loading, error } = useQuery(GET_USER_ROLE_PRIVILEGES);

	const dispatch = useDispatch();

  useEffect(() => {
    if (data && data.get_my_privileges && data.get_my_privileges.length > 0) {
      dispatch(setPrivileges(data));
    } else if (data && data.get_my_privileges && data.get_my_privileges.length === 0) {
			// handleLogout(instance);
    	Navigate(`/${ROUTECONTANT.NOACCESS}`);
		}
  })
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


  return { anchorEl, projectNavColor, onHome, onStudy, onProfile, onLogout, setAnchorEl, setProjectNav, onRoleNavigate}
};

export default useAppBar;

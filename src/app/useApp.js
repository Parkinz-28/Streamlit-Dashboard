import { GET_USER_ROLE_PRIVILEGES } from "../core/services/dataService/role/queries";
import { useQuery } from "@apollo/client";
import { useDispatch } from 'react-redux';
import { useEffect } from "react";
import { setPrivileges } from "./appSlice";
import { useNavigate } from 'react-router';
import ROUTECONTANT from "../core/routeConstants";
import { handleLogout } from "../core/services/authService/authService";
import { useMsal } from "@azure/msal-react";

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useApp = () => {
	const navigate = useNavigate();
	const { instance } = useMsal();
	const { data, loading, error } = useQuery(GET_USER_ROLE_PRIVILEGES);

	const dispatch = useDispatch();

	useEffect(() => {
		if (data && data.get_my_privileges && data.get_my_privileges.length > 0) {
			dispatch(setPrivileges(data));			
		} else if (data && data.get_my_privileges && data.get_my_privileges.length == 0) {
			handleLogout(instance);
    		navigate(`/${ROUTECONTANT.NOACCESS}`);
		}
	})

	return { data, loading, error };
};

export default useApp;
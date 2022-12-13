import { GET_USER_ROLE_PRIVILEGES } from "../core/services/dataService/role/queries";
import { useLazyQuery } from "@apollo/client";
import { useDispatch } from 'react-redux';
import { setPrivileges } from "./appSlice";
import { useNavigate } from 'react-router-dom';
import ROUTECONTANT from "../core/routeConstants";
import { useMsal } from "@azure/msal-react";
import { EventType } from "@azure/msal-browser";

/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useApp = () => {

	const { instance } = useMsal();
	const [getLazyPrivilege, { called, loading, data }] = useLazyQuery(GET_USER_ROLE_PRIVILEGES, { fetchPolicy: 'network-only' });
	const Navigate = useNavigate();
	const dispatch = useDispatch();
	if (!called && !loading) {
		if (data && data.get_my_privileges && data.get_my_privileges.length > 0) {
			dispatch(setPrivileges(data));
		} else if (data && data.get_my_privileges && data.get_my_privileges.length === 0) {
			Navigate(`/${ROUTECONTANT.NOACCESS}`);
		}
	}
	if (!called) {
		console.log("not called")
		instance?.addEventCallback((message) => {
			if (message.eventType === EventType.LOGIN_SUCCESS || message.eventType === EventType.HANDLE_REDIRECT_END) {
				getLazyPrivilege();
			}
		});
	}
	return { data };
	
};

export default useApp;
import { useState } from "react";
import { useDispatch } from 'react-redux';
import { useMsal } from "@azure/msal-react";
import { EventType } from "@azure/msal-browser";
import { useNavigate } from "react-router-dom";
import { useLazyQuery, useMutation } from "@apollo/client";

import { GET_USER_ROLE_PRIVILEGES } from "@core/services/dataService/role/queries";
import { ASSIGN_MEMBER } from "@core/services/dataService/role/mutations";
import { setPrivileges, setViewerRole } from "./appSlice";
import ROUTECONTANT from "@core/routeConstants.js";
import { JWT_TOKEN_MESSAGE, ERROR_CODE_NO_ACCESS } from "@core/constants";
import { useTranslation } from "react-i18next";
import { getViewerRole } from "@core/utilities/misc";

/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useApp = () => {
	const { instance } = useMsal();
	const { t } = useTranslation();
	const [getLazyPrivilege, { called, loading, data }] = useLazyQuery(GET_USER_ROLE_PRIVILEGES, { fetchPolicy: 'network-only' });
	const dispatch = useDispatch();
	const [loadMainPage, setLoadMainPage] = useState(false);
	const [updateRole] = useMutation(ASSIGN_MEMBER);
	const userDetails = instance.getActiveAccount();
	const nameSplit = userDetails?.name.split(' ');
	const roleData = sessionStorage.getItem(t("Role"))?.split(",");
	const isViewerRole =  getViewerRole(roleData);
	dispatch(setViewerRole(isViewerRole));
	const userInfo = {
		email_id: userDetails?.username,
		user_id: userDetails?.idTokenClaims?.oid,
		given_name: nameSplit?.length > 0 ? nameSplit[0] : '',
		family_name: nameSplit?.length > 0 ? nameSplit[1] : '',
		my_roles: {
			data: {
				role: "APPLICATION_ADMINISTRATOR"
			},
			on_conflict: {
				constraint: "user_role_ukey",
				update_columns: []
			}
		}
	};
	const Navigate = useNavigate();

	if (called && !loading) {
		if (data && data?.get_my_privileges && data?.get_my_privileges?.length > 0) {
			dispatch(setPrivileges(data));
		}
	}

	if (!called && window.location.pathname !== ERROR_CODE_NO_ACCESS) {
		instance?.addEventCallback((message) => {
			if (message.eventType === EventType.LOGIN_SUCCESS || message.eventType === EventType.HANDLE_REDIRECT_END) {
        updateRole({
          variables: {
            Objects: userInfo,
          },
        })
          .then((res) => {
            getLazyPrivilege();
            setLoadMainPage(true);
          })
          .catch((error) => {
            if (error.message === JWT_TOKEN_MESSAGE) {
			  Navigate(`/${ROUTECONTANT.NOACCESS}`);
            }
          });
      }
		});
	}
	return { isNotAuthorised: data?.get_my_privileges?.length === 0, loadMainPage, userDetails };

};

export default useApp;

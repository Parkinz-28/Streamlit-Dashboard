import { useState, useEffect } from "react";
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
  const isViewerRole = getViewerRole(roleData);
  dispatch(setViewerRole(isViewerRole));
  let rolesArray = roleData?.map((str) => ({ role: str }));
  const userInfo = {
    email_id: userDetails?.username,
    user_id: userDetails?.idTokenClaims?.oid,
    given_name: nameSplit?.length > 0 ? nameSplit[0] : '',
    family_name: nameSplit?.length > 0 ? nameSplit[1] : '',
    my_roles: {
      data: rolesArray,
      on_conflict: {
        constraint: "user_role_ukey",
        update_columns: []
      }
    }
  };
  const Navigate = useNavigate();
  const [apiCalled, setApiCalled] = useState(false);

  useEffect(() => {
    const handleEvent = (message) => {
      if (
        (message.eventType === EventType.LOGIN_SUCCESS ||
        message.eventType === EventType.HANDLE_REDIRECT_END) && window.location.pathname !== ERROR_CODE_NO_ACCESS
      ) {
        if (!apiCalled && checkRequiredValues(userInfo)) {
          setApiCalled(true); // Set the flag to prevent multiple calls
          updateRole({
            variables: {
             UserId: userDetails?.idTokenClaims?.oid,
              Objects: userInfo,
            },
          })
            .then(() => {
              getLazyPrivilege();
              setLoadMainPage(true);
            })
            .catch((error) => {
              setApiCalled(false); // Reset the flag in case of an error
              if (error.message === JWT_TOKEN_MESSAGE) {
                Navigate(`/${ROUTECONTANT.NOACCESS}`);
              }
            });
        }
      }
    };

    instance?.addEventCallback(handleEvent);

    return () => {
      instance?.removeEventCallback(handleEvent);
    };
  }, [apiCalled, instance, Navigate, updateRole, getLazyPrivilege, userInfo]);

  useEffect(() => {
    if (called && !loading && data && data.get_my_privileges && data.get_my_privileges.length > 0) {
      dispatch(setPrivileges(data));
    }
  }, [called, loading, data, dispatch]);

  const checkRequiredValues = (userInfo) => {
    // Check if all required values are present
    return userInfo.email_id && userInfo.user_id && userInfo.given_name && userInfo.family_name;
  };

  return { isNotAuthorised: data?.get_my_privileges?.length === 0, loadMainPage, userDetails };
};

export default useApp;

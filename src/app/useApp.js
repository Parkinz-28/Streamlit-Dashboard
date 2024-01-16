import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useMsal } from "@azure/msal-react";
import { useNavigate } from "react-router-dom";
import { useMutation, useSubscription } from "@apollo/client";

import { ASSIGN_MEMBER } from "@core/services/dataService/role/mutations";
import { setPrivileges, setViewerRole } from "./appSlice";
import ROUTECONTANT from "@core/routeConstants.js";
import { JWT_TOKEN_MESSAGE, ERROR_CODE_NO_ACCESS, NO_ROLE_MESSAGE } from "@core/constants";
import { useTranslation } from "react-i18next";
import { getViewerRole } from "@core/utilities/misc";
import { GET_USER_ROLE_PRIVILEGES_SUB } from "@core/services/dataService/role/subscriptions";

const useApp = () => {
  const { instance } = useMsal();
  const { t } = useTranslation();
  const {data: statusData} = useSubscription(
    GET_USER_ROLE_PRIVILEGES_SUB,
    { fetchPolicy: "network-only"}
  );
  const dispatch = useDispatch();
  const [loadMainPage, setLoadMainPage] = useState(false);
  const [updateRole] = useMutation(ASSIGN_MEMBER);
  const userDetails = instance.getActiveAccount();
  const nameSplit = userDetails?.name.split(" ");
  const roleData = sessionStorage.getItem(t("Role"))?.split(",");
  const isViewerRole = getViewerRole(roleData);
  dispatch(setViewerRole(isViewerRole));
  let rolesArray = roleData?.map((str) => ({ role: str }));
  const userInfo = {
    email_id: userDetails?.username,
    user_id: userDetails?.idTokenClaims?.oid,
    given_name: nameSplit?.length > 0 ? nameSplit[0] : "",
    family_name: nameSplit?.length > 0 ? nameSplit[1] : "",
    my_roles: {
      data: rolesArray,
      on_conflict: {
        constraint: "user_role_ukey",
        update_columns: [],
      },
    },
  };
  const Navigate = useNavigate();
  const [apiCalled, setApiCalled] = useState(false);

  useEffect(() => {
    if (!apiCalled && checkRequiredValues(userInfo)) {
      if (window.location.pathname !== ERROR_CODE_NO_ACCESS) {
        setApiCalled(true); // Set the flag to prevent multiple calls
        updateRole({
          variables: {
            UserId: userDetails?.idTokenClaims?.oid,
            Objects: userInfo,
          },
        })
          .then(() => {
            setLoadMainPage(true);
          })
          .catch((error) => {
            if (error.message === JWT_TOKEN_MESSAGE || error.message === NO_ROLE_MESSAGE) {
              Navigate(`/${ROUTECONTANT.NOACCESS}`);
            }else{
              setApiCalled(false); // Reset the flag in case of an error
            }
          });
      }
    }
  }, [
    apiCalled,
    instance,
    Navigate,
    updateRole,
    userInfo,
    roleData,
  ]);

  useEffect(() => {
      dispatch(setPrivileges(statusData));
  }, [ statusData, dispatch, roleData]);

  const checkRequiredValues = (userInfo) => {
    // Check if all required values are present
    return (
      userInfo.email_id &&
      userInfo.user_id &&
      userInfo.given_name &&
      userInfo.family_name &&
      (roleData !== undefined || roleData !== null)
    );
  };

  return {
    isNotAuthorised: statusData?.get_my_privileges?.length === 0,
    loadMainPage,
    userDetails,
  };
};

export default useApp;

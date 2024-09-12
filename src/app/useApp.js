import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useMsal } from "@azure/msal-react";
import { useNavigate } from "react-router-dom";
import { useLazyQuery, useMutation } from "@apollo/client";
import ROUTECONSTANT from "@core/routeConstants.js";
import { handleLogout, getToken } from "@core/services/authService/authService";
import { GET_USER_ROLE_PRIVILEGES } from "@core/services/dataService/role/queries";
import { ASSIGN_MEMBER } from "@core/services/dataService/role/mutations";
import { setPrivileges, setViewerRole } from "./appSlice";
import { JWT_TOKEN_MESSAGE, ERROR_CODE_NO_ACCESS, NO_ROLE_MESSAGE, IS_LOGGED_IN, WAIT_FOR_INITLIZATION, EDIT_BANNER_SETTINGS, SYNC_ROLE_INTERVAL } from "@core/constants";
import { useTranslation } from "react-i18next";
import { getViewerRole } from "@core/utilities/misc";
import { updateApplicationRoleRequest } from "@core/services/userService/updateApplicationRoleRequest";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import dateFormat from "../config/dateFormat";

const useApp = () => {
  const { instance } = useMsal();
  const { t } = useTranslation();
  const [getLazyPrivilege, { called, loading, data }] = useLazyQuery(
    GET_USER_ROLE_PRIVILEGES,
    { fetchPolicy: "network-only" }
  );
  const dispatch = useDispatch();
  const [loadMainPage, setLoadMainPage] = useState(false);
  const [updateRole] = useMutation(ASSIGN_MEMBER);
  const userDetails = instance.getActiveAccount();
  const nameSplit = userDetails?.name.split(" ");
  const roleData = sessionStorage.getItem(t("Role"))?.split(",");
  const isViewerRole = getViewerRole(roleData);
  const clearInvalidInterval = useRef(null);
  dispatch(setViewerRole(isViewerRole));
  const isBannerRole = data?.get_my_privileges[0]?.privileges.includes(EDIT_BANNER_SETTINGS);
  let rolesArray = roleData?.map((str) => ({ role: str }));
  const userInfo = {
    email_id: userDetails?.username,
    user_id: userDetails?.idTokenClaims?.oid,
    given_name: nameSplit?.length > 0 ? nameSplit[0] : "",
    family_name: nameSplit?.length > 0 ? nameSplit.slice(1).join(' ') : "",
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

  dateFormat();
  useEffect(() => {
    if (!apiCalled && checkRequiredValues(userInfo)) {
      if (!called && window.location.pathname !== ERROR_CODE_NO_ACCESS) {
        setApiCalled(true); // Set the flag to prevent multiple calls
        updateRole({
          variables: {
            UserId: userDetails?.idTokenClaims?.oid,
            Objects: userInfo,
          },
        })
          .then((res) => {
            if (res) {
              getLazyPrivilege().then(()=> setLoadMainPage(true));
              localStorage.setItem(IS_LOGGED_IN, true);
              setApiCalled(true);
            }
          })
          .catch((error) => {
            if (
              (error?.message === JWT_TOKEN_MESSAGE ||
                (error?.message?.includes(NO_ROLE_MESSAGE) !== -1 || error?.message?.includes(WAIT_FOR_INITLIZATION) === -1)) &&
              userInfo?.my_roles?.data !== undefined
            ) {
              Navigate(`/${ROUTECONSTANT.NOACCESS}`);
            } else {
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
    getLazyPrivilege,
    userInfo,
    roleData,
  ]);

  useEffect(() => {
    if (
      called &&
      !loading &&
      data &&
      data.get_my_privileges &&
      data.get_my_privileges.length > 0
    ) {
      dispatch(setPrivileges(data));
    }
  }, [called, loading, data, dispatch, roleData]);

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === IS_LOGGED_IN && event.newValue === null) {
        handleLogout(instance);
      }
    }

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    }
  }, [])

  const updateApplicationRoleOnInterval = () => {
    if (localStorage.getItem(IS_LOGGED_IN)) {
      getToken(instance, utilityServiceApiRequest).then((data) => {
        const token = data?.accessToken;
        updateApplicationRoleRequest(token).then((res) => {
        });
      });
    }
  };

  const updateApplicationRole = () => {
    if (localStorage.getItem(IS_LOGGED_IN)) {
      updateApplicationRoleOnInterval();
      clearInvalidInterval.current =  setInterval(() => {
        updateApplicationRoleOnInterval();
      }, SYNC_ROLE_INTERVAL);
    }
  };

  useEffect(()=>{
    updateApplicationRole();
    return()=>{
      clearInterval(clearInvalidInterval.current);
    }
  },[])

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
    isNotAuthorised: data?.get_my_privileges?.length === 0,
    loadMainPage,
    userDetails,
    isBannerRole
  };
};

export default useApp;

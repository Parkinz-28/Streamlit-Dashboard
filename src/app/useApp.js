import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useMsal } from "@azure/msal-react";
import { useLazyQuery, useQuery } from "@apollo/client";
import { handleLogout, getToken } from "@core/services/authService/authService";
import { GET_USER_ROLE_PRIVILEGES } from "@core/services/dataService/role/queries";
import { GET_SITE_TITLE } from "@core/services/dataService/shared/queries";
import { setPrivileges, setViewerRole, setSiteTitle } from "./appSlice";
import { ERROR_CODE_NO_ACCESS, IS_LOGGED_IN, SYNC_ROLE_INTERVAL } from "@core/constants";
import { useTranslation } from "react-i18next";
import { getViewerRole } from "@core/utilities/misc";
import { updateApplicationRoleRequest } from "@core/services/userService/updateApplicationRoleRequest";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";

const useApp = () => {
  const { instance } = useMsal();
  const { t } = useTranslation();
  const [isConfigured, setIsConfigured] = useState(false); // Track readiness
  const [getLazyPrivilege, { called, loading, data }] = useLazyQuery(
    GET_USER_ROLE_PRIVILEGES,
    { fetchPolicy: "network-only" }
  );
  const dispatch = useDispatch();
  const userDetails = instance.getActiveAccount();
  const nameSplit = userDetails?.name.split(" ");
  const roleData = sessionStorage.getItem(t("UseApp.Role"))?.split(",");
  const isViewerRole = getViewerRole(roleData);
  const clearInvalidInterval = useRef(null);
  dispatch(setViewerRole(isViewerRole));
  const userInfo = {
    email_id: userDetails?.username,
    user_id: userDetails?.idTokenClaims?.oid,
    given_name: nameSplit?.length > 0 ? nameSplit[0] : "",
    family_name: nameSplit?.length > 0 ? nameSplit.slice(1).join(' ') : "",
  };
  const appSyncRoleRef = useRef(false); //Need to refactor during SIT

  const updateApplicationRoleOnInterval = () => {
      getToken(instance, utilityServiceApiRequest).then((res) => {
        const token = res?.accessToken;
        updateApplicationRoleRequest(token).then((res) => {
          if(res?.success) {
            localStorage.setItem(IS_LOGGED_IN, true);
            getLazyPrivilege().then(() => {
              setIsConfigured(true); // Mark as configured
            });
          }
        })
      });
  };

  // need to check below useEffect during SIT for better solution
  useEffect(() => {
    if (checkRequiredValues(userInfo)) {
      if (!appSyncRoleRef.current && window.location.pathname !== ERROR_CODE_NO_ACCESS) {
        updateApplicationRoleOnInterval();
        appSyncRoleRef.current = true;
      }
    }
  }, [
    instance,
    getLazyPrivilege,
    userInfo,
    roleData,
  ]);

  useEffect(()=>{
    clearInvalidInterval.current =  setInterval(() => {
      updateApplicationRoleOnInterval();
    }, SYNC_ROLE_INTERVAL);
    return (()=>{
      if(clearInvalidInterval.current){
        clearInterval(clearInvalidInterval.current);
      }
    })
  },[])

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

  const { data: settings } = useQuery(GET_SITE_TITLE, {
    skip: !isConfigured, // Only subscribe if configured
  });

    // Update title directly
  if (settings?.general_settings) {
    const siteTitle = settings?.general_settings[0]?.setting_value;
    dispatch(setSiteTitle(siteTitle));
  }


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

};

export default useApp;
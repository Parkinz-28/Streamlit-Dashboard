import React from 'react';
import { AuthenticatedTemplate, UnauthenticatedTemplate } from "@azure/msal-react";
import { useQuery } from "@apollo/client";
import { GET_USER_ROLE_PRIVILEGES } from "@core/services/dataService/role/queries";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import { Login, NoAccess } from '@pages';
import { ROUTE_GUARD_TYPES } from './routeGuardTypes';
import { HvLoading } from '@hitachivantara/uikit-react-core';
import PropTypes from 'prop-types';
import { Navigate } from "react-router-dom";
import ROUTECONSTANT from "@core/routeConstants";

  


function ProtectedRoute({ children, routeGuardType, isBasePath }) {

  const { data, loading } = useQuery(GET_USER_ROLE_PRIVILEGES);
  const isNotAuthorized = data?.get_my_privileges?.length === 0;

  const { userRolePermissions } =  useControlPermissionService();
  const { isAdministrator, isSuperAdmin, isPermissionsLoaded } = userRolePermissions;

  return (
    <>
      { (loading) && <HvLoading style={{ height: '100%' }} /> }
      { !loading && (
        <>
          <AuthenticatedTemplate>
            <>
              { isNotAuthorized && <Navigate to={`/${ROUTECONSTANT.NOACCESS}`} /> }
              { routeGuardType === ROUTE_GUARD_TYPES.BASIC_AUTHORIZATION && (isNotAuthorized ? <NoAccess /> : children) }
              { isPermissionsLoaded && 
                <>
                  { routeGuardType === ROUTE_GUARD_TYPES.ADMIN && ((isAdministrator || isSuperAdmin) ? children : <NoAccess />) }
                  { routeGuardType === ROUTE_GUARD_TYPES.SUPER_ADMIN && (isSuperAdmin ? children : <NoAccess />) }
                </>
              }
            </>
          </AuthenticatedTemplate>
          <UnauthenticatedTemplate>
            { isBasePath && <Login /> }
            { !isBasePath && <Navigate to={`/`} /> }
          </UnauthenticatedTemplate>
        </>
      )}
    </>
  );
}

ProtectedRoute.propTypes = {
  routeGuardType: PropTypes.string,
  isBasePath: PropTypes.boolean,
  children: PropTypes.object
};

export default React.memo(ProtectedRoute);


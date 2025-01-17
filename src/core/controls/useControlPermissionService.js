import { useSelector } from "react-redux";
import { VIEWER } from "@core/constants";
import { appRoles } from "@core/enums";
import useCanvasLocked from "@customHooks/useCanvasLocked";
 
const useControlPermissionService = () => {
    const appHighestRole = useSelector((store) => store.permissionsStore?.appHighestRole);
    const controlPermissions = useSelector((store) => store.permissionsStore.controlPermissions);
    const projectRole = useSelector((store) => store.permissionsStore?.projectRole);

    const userRolePermissions = {
        isAdministrator: appHighestRole === appRoles.Administrator || false,
        isStandard: appHighestRole === appRoles.Standard || false,
        isSuperAdmin: appHighestRole === appRoles.SuperAdministrator || false,
        isViewer:  appHighestRole === appRoles.Restricted || projectRole === VIEWER || projectRole === null 
    };
    const isContextOutdated = useSelector((store) => store.workSpaceSaveInfo.isContextOutdated);
    const { isCanvasLockedExcludePublishArchived } = useCanvasLocked();
    const getControlPermission = (accessId) => {
        if (isContextOutdated || isCanvasLockedExcludePublishArchived) {
            return false;
        }
        return controlPermissions?.[accessId] || false;
    };

    // this function to be used where isContextOutdated is true
    const getControlPermissionWithoutContextOutdated = (accessId) => {
        return controlPermissions?.[accessId] || false;
    }
 
    return { getControlPermission, userRolePermissions, getControlPermissionWithoutContextOutdated };
};
 
export default useControlPermissionService;
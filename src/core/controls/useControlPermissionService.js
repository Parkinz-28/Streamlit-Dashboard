import { useSelector } from "react-redux";
import {ADMIN_ROLE, SUPER_ROLE, STANDARD} from "@core/constants";
import { VIEWER } from "@core/constants";
import { useTranslation } from "react-i18next";
import { getViewerRole } from "@core/utilities/misc";
 
const useControlPermissionService = () => {
    const { t } = useTranslation();
    const roleData = sessionStorage.getItem(t("Role"))?.split(",");
    const isRestrictedRole = getViewerRole(roleData);
 
    const controlPermissions = useSelector((store) => store.permissionsStore.controlPermissions);
    const appRole = useSelector((store) => store.permissionsStore?.appRole);

    const projectRole = useSelector((store) => store.permissionsStore?.projectRole);
    const userRolePermissions = {
        isAdministrator: appRole === ADMIN_ROLE || false,
        isStandard: appRole === STANDARD || false,
        isSuperAdmin: appRole === SUPER_ROLE || false,
        isViewer:  isRestrictedRole || projectRole === VIEWER || projectRole === null 
    };
    const isContextOutdated = useSelector((store) => store.workSpaceSaveInfo.isContextOutdated);
 
    const getControlPermission = (accessId) => {
        if (isContextOutdated) {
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
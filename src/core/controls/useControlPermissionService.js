import { useSelector } from "react-redux";
import {ADMIN_ROLE, SUPER_ROLE, STANDARD} from "@core/constants";

const useControlPermissionService = () => {
    const controlPermissions = useSelector((store) => store.permissionsStore.controlPermissions);
    const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
    const appRole = useSelector((store) => store.permissionsStore?.appRole);
    const userRolePermissions = {
        isAdministrator: appRole === ADMIN_ROLE || false,
        isStandard: appRole === STANDARD || false,
        isSuperAdmin: appRole === SUPER_ROLE || false,
    };
    const getControlPermission = (accessId) => {
        if(workspaceOutdated) return false;
        return controlPermissions?.[accessId] || false;
    }

    return { getControlPermission, userRolePermissions }
}

export default useControlPermissionService;
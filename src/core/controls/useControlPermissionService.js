import { useSelector } from "react-redux";
import { ADMIN_ROLE } from "@core/constants";

const useControlPermissionService = () => {
    const controlPermissions = useSelector((store) => store.permissionsStore.controlPermissions);
    const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
    const isAdministrator = useSelector((store) => store.permissionsStore?.appRole === ADMIN_ROLE) || false;
    const getControlPermission = (accessId) => {
        if(workspaceOutdated) return false;
        return controlPermissions?.[accessId] || false;
    }

    return { getControlPermission, isAdministrator }
}

export default useControlPermissionService;
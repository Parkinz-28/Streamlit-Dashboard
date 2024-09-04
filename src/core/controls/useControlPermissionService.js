import { useSelector } from "react-redux";

const useControlPermissionService = () => {
    const controlPermissions = useSelector((store) => store.permissionsStore.controlPermissions);
    const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
    const getControlPermission = (accessId) => {
        if(workspaceOutdated) return false;
        return controlPermissions?.[accessId] || false;
    }

    return { getControlPermission }
}

export default useControlPermissionService;
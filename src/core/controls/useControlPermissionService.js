import { SUPER } from "@core/constants";
import { useSelector } from "react-redux";

const useControlPermissionService = () => {
    const controlPermissions = useSelector((store) => store.permissionsStore.controlPermissions);

    const getControlPermission = (accessId) => {
        return controlPermissions?.[accessId] || false;
    }

    return { getControlPermission }
}

export default useControlPermissionService;
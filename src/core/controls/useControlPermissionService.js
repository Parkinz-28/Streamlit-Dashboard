import { SUPER } from "@core/constants";
import { useSelector } from "react-redux";

const useControlPermissionService = () => {
    const controlPermissions = useSelector((store) => store.permissionsStore.controlPermissions);
    const appRole = useSelector((store) => store.permissionsStore.appRole);

    const getControlPermission = (accessId)=>{
        if(appRole === SUPER) return true;
        return controlPermissions?.[accessId] || false;
    }
    return { getControlPermission }
}

export default useControlPermissionService;
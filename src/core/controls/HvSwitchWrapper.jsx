import React from "react";
import { HvSwitch } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";

const HvSwitchWrapper = (inputprops) => {
    const { accessId, accessType } = inputprops;

    const { getControlPermission } = useControlPermissionService()
    const hasPermission = getControlPermission(accessId) || false;

    if (accessType === AccessType.visibility) {
        if (!hasPermission) return <></>;
    }

    if (accessType === AccessType.readOnly) {
        return <HvSwitch {...inputprops} readOnly={hasPermission} />
    }

    if (accessType === AccessType.enablement) {
        return <HvSwitch {...inputprops} disabled={!hasPermission} />
    }
    return (<HvSwitch {...inputprops} />)
} 

export default HvSwitchWrapper;
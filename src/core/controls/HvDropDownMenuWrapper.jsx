

import React from "react";
import { HvDropDownMenu } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";

const HvDropDownMenuWrapper = (inputprops) => {
    const { accessId, accessType, hasAccess } = inputprops;

    const { getControlPermission } = useControlPermissionService()
    const hasPermission = getControlPermission(accessId) || false;
    
    if (accessType === AccessType.visibility) {
        if (hasAccess || !hasPermission) return <></>;
    }

    if (accessType === AccessType.enablement || accessType === AccessType.readOnly ) {
        if(hasAccess !== undefined || hasAccess !== null){
            return <HvDropDownMenu {...inputprops} disabled={!hasAccess} />
        }
        return <HvDropDownMenu {...inputprops} disabled={!hasPermission} />
    }

    return (<HvDropDownMenu {...inputprops} />)
} 

export default HvDropDownMenuWrapper;

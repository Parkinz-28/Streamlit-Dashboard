

import React from "react";
import { HvDropDownMenu } from "@hitachivantara/uikit-react-core";
import { useSelector } from "react-redux";

export const HvDropDownMenuMenuWrapper = (inputprops) => {
    const { accessId, accessType } = inputprops;

    const controlPermissions = useSelector((store) => store.permissionsStore.controlPermissions);
    const hasPermission = controlPermissions?.[accessId] || false;
    
    if (accessType === 'visibility') {
        if (!hasPermission) return <></>;
    }

    if (accessType === 'read-only') {
        return <HvDropDownMenu {...inputprops} readOnly={hasPermission} />
    }

    if (accessType === 'enabledisable') {
        return <HvDropDownMenu {...inputprops} disabled={hasPermission} />
    }
} 



import React from "react";
import { HvDropdown } from "@hitachivantara/uikit-react-core";
import { useSelector } from "react-redux";

export const HvDropdownWrapper = (inputprops) => {
    const { accessId, accessType } = inputprops;

    const controlPermissions = useSelector((store) => store.permissionsStore.controlPermissions);
    const hasPermission = controlPermissions?.[accessId] || false;
    
    if (accessType === 'visibility') {
        if (!hasPermission) return <></>;
    }

    if (accessType === 'read-only') {
        return <HvDropdown {...inputprops} readOnly={hasPermission} />
    }

    if (accessType === 'enabledisable') {
        return <HvDropdown {...inputprops} disabled={hasPermission} />
    }
} 

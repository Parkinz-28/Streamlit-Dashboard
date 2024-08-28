

import React from "react";
import { HvRadio } from "@hitachivantara/uikit-react-core";
import { useSelector } from "react-redux";

export const HvRadioWrapper = (inputprops) => {
    const { accessId, accessType } = inputprops;

    const controlPermissions = useSelector((store) => store.permissionsStore.controlPermissions);
    const hasPermission = controlPermissions?.[accessId] || false;
    
    if (accessType === 'visibility') {
        if (!hasPermission) return <></>;
    }

    if (accessType === 'read-only') {
        return <HvRadio {...inputprops} readOnly={hasPermission} />
    }

    if (accessType === 'enabledisable') {
        return <HvRadio {...inputprops} disabled={hasPermission} />
    }
} 

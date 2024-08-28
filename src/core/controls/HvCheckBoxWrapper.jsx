

import React from "react";
import { HvCheckBox } from "@hitachivantara/uikit-react-core";
import { useSelector } from "react-redux";

export const HvCheckBoxWrapper = (inputprops) => {
    const { accessId, accessType } = inputprops;

    const controlPermissions = useSelector((store) => store.permissionsStore.controlPermissions);
    const hasPermission = controlPermissions?.[accessId] || false;
    
    if (accessType === 'visibility') {
        if (!hasPermission) return <></>;
    }

    if (accessType === 'read-only') {
        return <HvCheckBox {...inputprops} readOnly={hasPermission} />
    }

    if (accessType === 'enabledisable') {
        return <HvCheckBox {...inputprops} disabled={hasPermission} />
    }
} 

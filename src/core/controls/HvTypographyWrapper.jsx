import React from "react";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import { useSelector } from "react-redux";

export const HvTypographyWrapper = (inputprops) => {
    const { accessId, accessType } = inputprops;

    const controlPermissions = useSelector((store) => store.permissionsStore.controlPermissions);
    const hasPermission = controlPermissions?.[accessId] || false;
    
    if (accessType === 'visibility') {
        if (!hasPermission) return <></>;
    }

    if (accessType === 'read-only') {
        return <HvTypography {...inputprops} readOnly={hasPermission} />
    }

    if (accessType === 'enabledisable') {
        return <HvTypography {...inputprops} disabled={hasPermission} />
    }

    return <HvTypography {...inputprops} /> 
} 
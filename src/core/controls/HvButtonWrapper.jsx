import React from "react";
import { HvButton } from "@hitachivantara/uikit-react-core";
import { useSelector } from "react-redux";

export const HvButtonWrapper = (inputprops) => {
    const { accessId, accessType } = inputprops;

    const controlPermissions = useSelector((store) => store.permissionsStore.controlPermissions);
    const hasPermission = controlPermissions?.[accessId] || false;
    
    if (accessType === 'visibility') {
        if (!hasPermission) return <></>;
    }

    if (accessType === 'read-only') {
        return <HvButton {...inputprops} readOnly={hasPermission} />
    }

    if (accessType === 'enabledisable') {
        return <HvButton {...inputprops} disabled={hasPermission} />
    }

    return <HvButton {...inputprops} /> 
} 
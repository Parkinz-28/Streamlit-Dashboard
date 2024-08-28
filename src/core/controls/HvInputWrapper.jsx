import React from "react";
import { HvInput } from "@hitachivantara/uikit-react-core";
import { useSelector } from "react-redux";

export const HvInputWrapper = (inputprops) => {
    const { accessId, accessType } = inputprops;

    const controlPermissions = useSelector((store) => store.permissionsStore.controlPermissions);
    const hasPermission = controlPermissions?.[accessId] || false;
    
    if (accessType === 'visibility') {
        if (!hasPermission) return <></>;
    }

    if (accessType === 'read-only') {
        return <HvInput {...inputprops} readOnly={hasPermission} />
    }

    if (accessType === 'enabledisable') {
        return <HvInput {...inputprops} disabled={hasPermission} />
    }
} 
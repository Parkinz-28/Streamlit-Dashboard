import React from "react";
import { HvInput } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvInputWrapper = (inputprops) => {
    const { accessId, accessType, orAccess, andAccess } = inputprops;

    const disableInjectingGlobalStyles = inputprops.disableInjectingGlobalStyles !== false;

    const { getControlPermission } = useControlPermissionService()
    let hasPermission = getControlPermission(accessId) || false;
    if(andAccess !== undefined){  
        hasPermission = hasPermission && !andAccess  
    }
    if(orAccess !== undefined){
        hasPermission = hasPermission || orAccess
    }
    if (accessType === AccessType.visibility) {
        if (!hasPermission) return <></>;
    }

    if (accessType === AccessType.readOnly) {
        return <HvInput {...inputprops} readOnly={!hasPermission} disableInjectingGlobalStyles={disableInjectingGlobalStyles} />
    }

    if (accessType === AccessType.enablement) {
        return <HvInput {...inputprops} disabled={!hasPermission} disableInjectingGlobalStyles={disableInjectingGlobalStyles} />
    }
    return (<HvInput {...inputprops} disableInjectingGlobalStyles={disableInjectingGlobalStyles} />)
} 

HvInputWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string,
    orAccess: PropTypes.bool,
    andAccess: PropTypes.bool,
};

export default HvInputWrapper
import React from "react";
import { HvButton,HvIconButton } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvButtonWrapper = (inputprops) => {
    const { accessId, accessType, orAccess, andAccess } = inputprops;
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
        return inputprops.onlyIcon ? 
        <HvIconButton {...inputprops} disabled={!hasPermission} /> : 
        <HvButton {...inputprops} disabled={!hasPermission} />;
    }

    if (accessType === AccessType.enablement) {
        return inputprops.onlyIcon ? 
        <HvIconButton {...inputprops} disabled={!hasPermission} /> : 
        <HvButton {...inputprops} disabled={!hasPermission} />;
    }
    if (inputprops.onlyIcon){
        return <HvIconButton {...inputprops}/>
    }

    return (<HvButton {...inputprops} />) 
} 

HvButtonWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string,
    orAccess: PropTypes.bool,
    andAccess: PropTypes.bool
};

export default HvButtonWrapper
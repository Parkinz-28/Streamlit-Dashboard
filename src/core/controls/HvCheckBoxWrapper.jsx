

import React from "react";
import { HvCheckBox } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvCheckBoxWrapper = (inputprops) => {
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
        if (!hasPermission || orAccess) return <></>;
    }

    if (accessType === AccessType.readOnly) {
        return <HvCheckBox {...inputprops} readOnly={!hasPermission } />
    }

    if (accessType === AccessType.enablement) {
        return <HvCheckBox {...inputprops} disabled={!hasPermission } />
    }

    return (<HvCheckBox {...inputprops} />)
} 

HvCheckBoxWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string,
    orAccess: PropTypes.bool,
    andAccess: PropTypes.bool,
};


export default HvCheckBoxWrapper

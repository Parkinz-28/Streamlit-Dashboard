

import React from "react";
import { HvDropdown } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvDropdownWrapper = (inputprops) => {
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
        return <HvDropdown {...inputprops} readOnly={!hasPermission} />
    }

    if (accessType === AccessType.enablement) {
        return <HvDropdown {...inputprops} disabled={!hasPermission} />
    }

    return <HvDropdown {...inputprops} /> 
} 

HvDropdownWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string,
    orAccess: PropTypes.bool,
    andAccess: PropTypes.bool,
};

export default HvDropdownWrapper



import React from "react";
import { HvDropDownMenu } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvDropDownMenuWrapper = (inputprops) => {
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
        if (orAccess || !hasPermission) return <></>;
    }
    if (accessType === AccessType.readOnly) {
        return <HvDropDownMenu {...inputprops} disabled={!hasPermission} />
    }

    if (accessType === AccessType.enablement) {
        return <HvDropDownMenu {...inputprops} disabled={!hasPermission} />
    }
    
    return (<HvDropDownMenu {...inputprops} />)
} 

HvDropDownMenuWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string,
    orAccess: PropTypes.bool,
    andAccess: PropTypes.bool,
};

export default HvDropDownMenuWrapper;

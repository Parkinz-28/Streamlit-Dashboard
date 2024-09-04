import React from "react";
import { HvSwitch } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvSwitchWrapper = (inputprops) => {
    const { accessId, accessType, hasAccess, andAccess, orAccess } = inputprops;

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
        return <HvSwitch {...inputprops} readOnly={!hasPermission} />
    }

    if (accessType === AccessType.enablement) {
        if (hasAccess?.customCondition) return <HvSwitch {...inputprops} disabled={!hasPermission || hasAccess?.toDisable} />;
        return <HvSwitch {...inputprops} disabled={!hasPermission} />
    }
    return (<HvSwitch {...inputprops} />)
} 

HvSwitchWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string,
    orAccess: PropTypes.bool,
    andAccess: PropTypes.bool,
};

export default HvSwitchWrapper;
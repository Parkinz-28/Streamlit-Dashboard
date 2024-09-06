import React from "react";
import { HvTagsInput } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvTagsInputWrapper = (inputprops) => {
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
        return <HvTagsInput {...inputprops} readOnly={!hasPermission} />
    }

    if (accessType === AccessType.enablement) {
        return <HvTagsInput {...inputprops} disabled={!hasPermission} />
    }
    return (<HvTagsInput {...inputprops} />)
} 

HvTagsInputWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string,
    orAccess: PropTypes.bool,
    andAccess: PropTypes.bool,
};

export default HvTagsInputWrapper
import React from "react";
import { HvTextArea } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvTextAreaWrapper = (inputprops) => {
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
        return <HvTextArea {...inputprops} readOnly={!hasPermission} />
    }

    if (accessType === AccessType.enablement) {
        return <HvTextArea {...inputprops} disabled={!hasPermission} />
    }
    return (<HvTextArea {...inputprops} />)
} 

HvTextAreaWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string,
    orAccess: PropTypes.bool,
    andAccess: PropTypes.bool,
};

export default HvTextAreaWrapper
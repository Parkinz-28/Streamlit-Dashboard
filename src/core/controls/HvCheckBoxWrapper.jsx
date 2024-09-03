

import React from "react";
import { HvCheckBox } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvCheckBoxWrapper = (inputprops) => {
    const { accessId, accessType, hasAccess } = inputprops;

    const { getControlPermission } = useControlPermissionService()
    const hasPermission = getControlPermission(accessId) || false;
    
    if (accessType === AccessType.visibility) {
        if (!hasPermission || hasAccess) return <></>;
    }

    if (accessType === AccessType.readOnly) {
        return <HvCheckBox {...inputprops} readOnly={!hasPermission || hasAccess} />
    }

    if (accessType === AccessType.enablement) {
        return <HvCheckBox {...inputprops} disabled={!hasPermission || hasAccess} />
    }

    return (<HvCheckBox {...inputprops} />)
} 

HvCheckBoxWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string,
    hasAccess: PropTypes.bool,
};


export default HvCheckBoxWrapper

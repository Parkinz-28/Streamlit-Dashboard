

import React from "react";
import { HvRadio } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvRadioWrapper = (inputprops) => {
    const { accessId, accessType } = inputprops;

    const { getControlPermission } = useControlPermissionService()
    const hasPermission = getControlPermission(accessId) || false;
    
    if (accessType === AccessType.visibility) {
        if (!hasPermission) return <></>;
    }

    if (accessType === AccessType.readOnly) {
        return <HvRadio {...inputprops} readOnly={hasPermission} />
    }

    if (accessType === AccessType.enablement) {
        return <HvRadio {...inputprops} disabled={hasPermission} />
    }
    return (<HvRadio {...inputprops} />)  
} 

HvRadioWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string
};

export default HvRadioWrapper;

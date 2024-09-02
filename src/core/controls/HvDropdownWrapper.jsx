

import React from "react";
import { HvDropdown } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvDropdownWrapper = (inputprops) => {
    const { accessId, accessType } = inputprops;

    const { getControlPermission } = useControlPermissionService()
    const hasPermission = getControlPermission(accessId) || false;
    if (accessType === AccessType.visibility) {
        if (!hasPermission) return <></>;
    }

    if (accessType === AccessType.readOnly) {
        return <HvDropdown {...inputprops} readOnly={hasPermission} />
    }

    if (accessType === AccessType.enablement) {
        return <HvDropdown {...inputprops} disabled={hasPermission} />
    }

    return <HvDropdown {...inputprops} /> 
} 

HvDropdownWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string
};

export default HvDropdownWrapper

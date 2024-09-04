import React from "react";
import { HvInput } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvInputWrapper = (inputprops) => {
    const { accessId, accessType } = inputprops;

    const { getControlPermission } = useControlPermissionService()
    const hasPermission = getControlPermission(accessId) || false;
    
    if (accessType === AccessType.visibility) {
        if (!hasPermission) return <></>;
    }

    if (accessType === AccessType.readOnly) {
        return <HvInput {...inputprops} readOnly={!hasPermission} />
    }

    if (accessType === AccessType.enablement) {
        return <HvInput {...inputprops} disabled={!hasPermission} />
    }
    return (<HvInput {...inputprops} />)
} 

HvInputWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string
};

export default HvInputWrapper
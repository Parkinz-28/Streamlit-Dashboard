import React from "react";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvTypographyWrapper = (inputprops) => {
    const { accessId, accessType } = inputprops;

    const { getControlPermission } = useControlPermissionService()
    const hasPermission = getControlPermission(accessId) || false;

    if (accessType === AccessType.visibility) {
        if (!hasPermission) return <></>;
    }

    if (accessType === AccessType.readOnly) {
        return <HvTypography {...inputprops} readOnly={hasPermission} />
    }

    if (accessType === AccessType.enablement) {
        return <HvTypography {...inputprops} disabled={!hasPermission} />
    }

    return (<HvTypography {...inputprops} />)
} 

HvTypographyWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string
};

export default HvTypographyWrapper
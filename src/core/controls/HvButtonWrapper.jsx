import React from "react";
import { HvButton } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvButtonWrapper = (inputprops) => {
    const { accessId, accessType, hasAccess } = inputprops;
    const { getControlPermission } = useControlPermissionService()
    const hasPermission = getControlPermission(accessId) || false;
    if (accessType === AccessType.visibility) {
        if (hasAccess) return <HvButton {...inputprops} />;
        if (!hasPermission) return <></>;
    }

    if (accessType === AccessType.readOnly) {
        return <HvButton {...inputprops} disabled={!hasPermission || hasAccess} />
    }

    if (accessType === AccessType.enablement) {
        return <HvButton {...inputprops} disabled={!hasPermission || hasAccess} />
    }

    return (<HvButton {...inputprops} />) 
} 

HvButtonWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string,
    hasAccess: PropTypes.bool
};

export default HvButtonWrapper
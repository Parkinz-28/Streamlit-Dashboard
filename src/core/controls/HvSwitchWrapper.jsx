import React from "react";
import { HvSwitch } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvSwitchWrapper = (inputprops) => {
    const { accessId, accessType, hasAccess } = inputprops;

    const { getControlPermission } = useControlPermissionService()
    const hasPermission = getControlPermission(accessId) || false;

    if (accessType === AccessType.visibility) {
        if (!hasPermission) return <></>;
    }

    if (accessType === AccessType.readOnly) {
        return <HvSwitch {...inputprops} readOnly={hasPermission} />
    }

    if (accessType === AccessType.enablement) {
        if (hasAccess.isPendingApproval) return <HvSwitch {...inputprops} disabled={!hasPermission || hasAccess.approveReject} />;
        return <HvSwitch {...inputprops} disabled={!hasPermission} />
    }
    return (<HvSwitch {...inputprops} />)
} 

HvSwitchWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string
};

export default HvSwitchWrapper;
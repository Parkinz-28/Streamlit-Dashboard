import React from "react";
import { HvTextArea } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvTextAreaWrapper = (inputprops) => {
    const { accessId, accessType, hasAccess } = inputprops;

    const { getControlPermission } = useControlPermissionService()
    const hasPermission = getControlPermission(accessId) || false;
    
    if (accessType === AccessType.visibility) {
        if (!hasPermission || hasAccess) return <></>;
    }

    if (accessType === AccessType.readOnly) {
        return <HvTextArea {...inputprops} readOnly={!hasPermission || hasAccess} />
    }

    if (accessType === AccessType.enablement) {
        return <HvTextArea {...inputprops} disabled={!hasPermission || hasAccess} />
    }
    return (<HvTextArea {...inputprops} />)
} 

HvTextAreaWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string,
    hasAccess: PropTypes.bool
};

export default HvTextAreaWrapper
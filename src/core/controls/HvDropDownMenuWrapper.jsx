

import React from "react";
import { HvDropDownMenu } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";

const HvDropDownMenuWrapper = (inputprops) => {
    const { accessId, accessType, hasAccess } = inputprops;

    const { getControlPermission } = useControlPermissionService()
    const hasPermission = getControlPermission(accessId) || false;
    
    if (accessType === AccessType.visibility) {
        if (hasAccess || !hasPermission) return <></>;
    }

    if (accessType === AccessType.enablement || accessType === AccessType.readOnly ) {
        if(hasAccess !== undefined || hasAccess !== null){
            return <HvDropDownMenu {...inputprops} disabled={!hasAccess} />
        }
        return <HvDropDownMenu {...inputprops} disabled={!hasPermission} />
    }

    return (<HvDropDownMenu {...inputprops} />)
} 

HvDropDownMenuWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string,
    hasAccess: PropTypes.bool,
};

export default HvDropDownMenuWrapper;

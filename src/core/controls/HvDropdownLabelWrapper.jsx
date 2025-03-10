import React from "react";
import { HvDropdown, HvTypography } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import PropTypes from "prop-types";
import { css } from "@emotion/css";

const styles = {
    viewOnly: css({
        display: "flex",
        flexDirection: "column",
        gap: 11
    })
};

const HvDropdownLabelWrapper = (inputprops) => {
    const styling = styles;
    const { accessId, accessType, andAccess, orAccess } = inputprops;

    const { getControlPermission } = useControlPermissionService()
    let hasPermission = getControlPermission(accessId) || false;

    if(andAccess !== undefined){  
        hasPermission = hasPermission && !andAccess  
    }
    if(orAccess !== undefined){
        hasPermission = hasPermission || orAccess
    }

    if (accessType === AccessType.visibility) {
        if (!hasPermission) return <></>;
    }

    if (accessType === AccessType.readOnly) {
        if (!hasPermission) {
            if(inputprops?.labelContent){
                return inputprops.labelContent;
            }
            const value = inputprops?.selectedValue || ''
            return (<div className={styling.viewOnly}>
                <HvTypography variant="label">{inputprops.label}</HvTypography>
                <HvTypography> {value} </HvTypography>
            </div>)
        }
    }

    if (accessType === AccessType.enablement) {
        return <HvDropdown {...inputprops} disabled={!hasPermission} />
    }
    
    return <HvDropdown {...inputprops} />
} 

HvDropdownLabelWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string,
    orAccess: PropTypes.bool,
    andAccess: PropTypes.bool
};

export default HvDropdownLabelWrapper
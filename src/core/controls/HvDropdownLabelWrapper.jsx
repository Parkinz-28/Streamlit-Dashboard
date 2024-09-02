import React from "react";
import { HvDropdown, HvTypography } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import { makeStyles } from "@mui/styles";
import PropTypes from "prop-types";

const useStyles = makeStyles((theme) => ({
    viewOnly: {
        display: "flex",
        flexDirection: "column",
        gap: 11
    }
}))

const HvDropdownLabelWrapper = (inputprops) => {
    const styling = useStyles();
    const { accessId, accessType } = inputprops;

    const { getControlPermission } = useControlPermissionService()
    const hasPermission = getControlPermission(accessId) || false;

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
                <HvTypography variant="highlightText">{inputprops.label}</HvTypography>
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
    accessType: PropTypes.string
};

export default HvDropdownLabelWrapper
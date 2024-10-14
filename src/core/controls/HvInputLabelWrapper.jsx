import React from "react";
import { HvInput, HvTypography } from "@hitachivantara/uikit-react-core";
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

const HvInputLabelWrapper = (inputprops) => {
    const styling = useStyles();
    const { accessId, accessType, orAccess, andAccess } = inputprops;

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
                return inputprops?.labelContent
            }
            const value = inputprops?.value || inputprops?.defaultValue 
            return (<div className={styling.viewOnly}>
                <HvTypography variant="highlightText">{inputprops.label}</HvTypography>
                <HvTypography> {value} </HvTypography>
            </div>)
        }
    }

    if (accessType === AccessType.enablement) {
        return <HvInput {...inputprops} disabled={!hasPermission} />
    }
    
    return <HvInput {...inputprops} />
} 

HvInputLabelWrapper.propTypes = {
    accessId: PropTypes.string,
    accessType: PropTypes.string,
    andAccess: PropTypes.bool,
    orAccess: PropTypes.bool,
};

export default HvInputLabelWrapper
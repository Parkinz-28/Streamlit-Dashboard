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
    const { accessId, accessType } = inputprops;

    const { getControlPermission } = useControlPermissionService()
    const hasPermission = getControlPermission(accessId) || false;
   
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
};

export default HvInputLabelWrapper
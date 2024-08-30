import React from "react";
import { HvInput, HvTypography } from "@hitachivantara/uikit-react-core";
import { AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "./useControlPermissionService";
import { makeStyles } from "@mui/styles";

const useStyles = makeStyles((theme) => ({
    viewOnly: {
        display: "flex",
        flexDirection: "column",
        gap: 11
    }
}))

export const HvInputLabelWrapper = (inputprops) => {
    const styling = useStyles();
    const { accessId, accessType } = inputprops;

    const { getControlPermission, isViewer } = useControlPermissionService()
    const hasPermission = getControlPermission(accessId) || false;

  
    if (isViewer) {
        return (<div className={styling.viewOnly}>
            <HvTypography variant="highlightText">{inputprops.label}</HvTypography>
            <HvTypography> {inputprops?.defaultValue} </HvTypography>
        </div>)
    }
    if (accessType === AccessType.visibility) {
        if (!hasPermission) return <></>;
    }

    if (accessType === AccessType.readOnly) {
        if(accessId === "editProjectShortName"){
            console.log(accessId, accessType, hasPermission)
        }
        if (!hasPermission) {
            return (<div className={styling.viewOnly}>
                <HvTypography variant="highlightText">{inputprops.label}</HvTypography>
                <HvTypography> {inputprops?.defaultValue} </HvTypography>
            </div>)
        }
    }

    if (accessType === AccessType.enablement) {
        return <HvInput {...inputprops} disabled={!hasPermission} />
    }
    
    return <HvInput {...inputprops} />
} 
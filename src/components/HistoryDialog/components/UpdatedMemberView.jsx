import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";

const useStyles = makeStyles((theme) => ({
    projectNameStyle: {
        margin: "0px 0px -18px 25px",
        display: "flex",
    },
    stationNameStyle: {
        margin: "0px 0px 0px 0px",
        lineHeight: "21px"
    },
    stationContentStyle: {
        margin: "0px 0px 0px 16px",
        lineHeight: "21px"
    },
    stateStyle: {
        margin: "1px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`
    },
    resourceOldNameStyle: {
        margin: "1px 0px 0px 5px",
        padding: "2px 4px 2px 6px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
        textDecoration: "line-through",
        color: `${theme.hv.palette.atmosphere.atmo5}`
    },
}));

const UpdatedMemberView = (props) => {
    const styling = useStyles();
    const { t } = useTranslation();
    return (
        <>
            {props?.auditTracingData?.updated_values?.UpdatedMembers?.map((member) => {
                return (
                    <> 
                        <HvDialogContent className={styling.projectNameStyle}>
                            <HvTypography className={styling.stationNameStyle}>
                                {t("MemberModified")}
                            </HvTypography>
                            <HvTypography className={styling.stateStyle}>
                                {member?.user_id}
                            </HvTypography>
                        </HvDialogContent>
                        <HvDialogContent className={styling.projectNameStyle}>
                            <HvTypography className={styling.stationContentStyle}>
                                {t("RoleDescription")}
                            </HvTypography>
                            <HvTypography className={styling.resourceOldNameStyle}>
                                {member?.old}
                            </HvTypography>
                            <HvTypography className={styling.stateStyle}>
                                {member?.new}
                            </HvTypography>
                        </HvDialogContent>
                        <HvDialogContent className={styling.projectNameStyle}>
                            <HvTypography className={styling.stationContentStyle}>
                                {t("ProjectPermission")}
                            </HvTypography>
                            <HvTypography className={styling.stateStyle}>
                                {member?.project_role}
                            </HvTypography>
                        </HvDialogContent>
                    </>
                )
            })}
        </>
    )
};

UpdatedMemberView.propTypes = {
    auditTracingData: PropTypes.object
};

export default UpdatedMemberView;

import React from "react";
import { useTranslation } from "react-i18next";
import {
    HvTypography, HvDialogContent, HvTooltip, HvOverflowTooltip
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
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
        lineHeight: "21px",
        wordWrap: "break-word",
    },
    stateStyle: {
        margin: "1px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`
    },
    oldTitleStyle: {
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
        padding: "0px 4px 2px 4px",
        marginLeft: "5px",
        color: `${theme.hv.palette.atmosphere.atmo5}`,
        textOverflow: "ellipsis",
        maxWidth: "200px"
    },
}));

const AddedDeletedMemberHistoryView = (props) => {
    const styling = useStyles();
    const { t } = useTranslation();

    const renderAddedDeletedHistory = (member) => {
        return (
            <>
                {member?.role_desc?.length > 0 ?
                    <HvDialogContent className={styling.projectNameStyle}>
                        <HvTypography className={styling.stationContentStyle}>
                            {t("RoleDescription")}
                        </HvTypography>
                        <HvTooltip>
                            {member?.role_desc?.length > 30 ?
                                <HvOverflowTooltip data={member?.role_desc} className={styling.oldTitleStyle} /> :
                                <HvTypography className={styling.oldTitleStyle}>{member?.role_desc}</HvTypography>}
                        </HvTooltip>
                    </HvDialogContent> : ""}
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
    }

    return (
        <>
            {props?.auditTracingData?.updated_values?.AddedMembers?.map((member) => {
                return (
                    <>
                        <HvDialogContent className={styling.projectNameStyle}>
                            <HvTypography className={styling.stationNameStyle}>
                                {t("AddedMember")}
                            </HvTypography>
                            <HvTypography className={styling.stateStyle}>
                                {member?.username}
                            </HvTypography>
                        </HvDialogContent>
                        {renderAddedDeletedHistory(member)}
                    </>
                )
            })}
            {props?.auditTracingData?.updated_values?.DeletedMembers?.map((member, index) => {
                return (
                    <>
                        <HvDialogContent className={styling.projectNameStyle}>
                            <HvTypography className={styling.stationNameStyle}>
                                {t("DeletedMember")}
                            </HvTypography>
                            <HvTypography className={styling.stateStyle}>
                                {member?.username}
                            </HvTypography>
                        </HvDialogContent>
                        {renderAddedDeletedHistory(member)}
                    </>
                )
            })}
        </>
    )
};

AddedDeletedMemberHistoryView.propTypes = {
    auditTracingData: PropTypes.object
};

export default AddedDeletedMemberHistoryView;

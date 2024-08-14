import React from "react";
import {
    HvTypography, HvDialogContent,
    HvOverflowTooltip
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import PropTypes from "prop-types";
import { ROLE_DESC, PROJECT_ROLE } from "@core/constants"

const useStyles = makeStyles((theme) => ({
    resourceNameStyle: {
        margin: "-2px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`
    },
    resourceStationStyle: {
        margin: "1px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`
    },
    resourceOldNameStyle: {
        margin: "-2px 0px 0px 5px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
        padding: "2px 4px 2px 4px",
        textDecoration: "line-through",
        color: `${theme.hv.palette.atmosphere.atmo5}`
    },
    projectNameStyle: {
        margin: "0px 0px -18px 25px",
        display: "flex",
        lineHeight: "21px"
    },
    stationNameStyle: {
        margin: "-15px 0px -18px 25px",
        display: "flex"
    },
    stationFieldStyle: {
        margin: "0px 0px 0px 16px",
        textWrap: "nowrap"
    },
    nextStyle: {
        marginLeft: "5px",
        width: "9px"
    },
    changeSnNameStyle: {
        margin: "0px 0px 0px 0px",
        lineHeight: "21px"
    }
}));

const UpdatedMemberHistoryView = (props) => {
    const styling = useStyles();
    const { t } = useTranslation();

    const renderRoleDescription = (member) => {
        if(member?.old?.length > 0){
            return renderUpdatedRoleDesc(member)
        } else if(member?.new?.length > 0){
            return renderNewRoleDesc(member)
        } else {
            return {};
        }
    }

    const renderUpdatedRoleDesc = (member) => {
        return (
            <>
                {member?.old?.length > 13 ? < HvOverflowTooltip data={member?.old} className={styling.resourceOldNameStyle}></ HvOverflowTooltip> :
                    <HvTypography className={styling.resourceOldNameStyle} >{member?.old}</HvTypography>
                }
                <img alt='' className={styling.nextStyle} src={ICONS.NEXT} />
                {member?.new?.length > 13 ? < HvOverflowTooltip data={member?.new} className={styling.resourceNameStyle}></ HvOverflowTooltip> :
                    <HvTypography className={styling.resourceNameStyle} >{member?.new}</HvTypography>
                }
            </>
        )
    }

    const renderNewRoleDesc = (member) => {
        return (
            (member?.new?.length > 30) ?
                <HvOverflowTooltip data={member?.new} className={styling.resourceNameStyle} /> :
                <HvTypography className={styling.resourceNameStyle}>
                    {member?.new}
                </HvTypography>
        )
    }

    if (!props?.auditTracingData?.updated_values?.UpdatedMembers) {
        return null;
    }

    const groupedMembers = props?.auditTracingData?.updated_values?.UpdatedMembers?.reduce((acc, member) => {
        if (!acc[member.user_name]) {
            acc[member.user_name] = [];
        }
        acc[member?.user_name].push(member);
        return acc;
    }, {});

    return (
        <>
            {Object.entries(groupedMembers).map(([user_name, members]) => (
                <>
                    <HvDialogContent className={styling.projectNameStyle}>
                        <HvTypography className={styling.changeSnNameStyle}>
                            {t("MemberModified")}
                        </HvTypography>
                        <HvTypography className={styling.resourceStationStyle}>
                            {user_name}
                        </HvTypography>
                    </HvDialogContent>
                    {members.map((member) => (
                        <HvDialogContent key={member?.user_id} className={styling.stationNameStyle}>
                            {member?.attribute === ROLE_DESC ? (
                                <>
                                    <HvTypography className={styling.stationFieldStyle}>
                                        {t("RoleDescription")}
                                    </HvTypography>
                                    {renderRoleDescription(member)}
                                </>
                            ) : ("")}
                            {member?.attribute === PROJECT_ROLE ? (
                                <>
                                    <HvTypography className={styling.stationFieldStyle}>
                                        {t("ProjectPermission")}
                                    </HvTypography>
                                    <HvTypography className={styling.resourceOldNameStyle}>
                                        {member?.old}
                                    </HvTypography>
                                    <img alt='' className={styling.nextStyle} src={ICONS.NEXT} />
                                    <HvTypography className={styling.resourceNameStyle}>
                                        {member?.new}
                                    </HvTypography>
                                </>
                            ) : ""}
                        </HvDialogContent>
                    ))}
                </>
            ))}
        </>
    );
}

UpdatedMemberHistoryView.propTypes = {
    auditTracingData: PropTypes.object
};

export default UpdatedMemberHistoryView;

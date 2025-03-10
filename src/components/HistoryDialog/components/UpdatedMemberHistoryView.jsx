import React from "react";
import {
    HvTypography, HvDialogContent,
    HvOverflowTooltip
} from "@hitachivantara/uikit-react-core";
import { styles } from './styles';
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import PropTypes from "prop-types";
import { ROLE_DESC, PROJECT_ROLE } from "@core/constants"


const UpdatedMemberHistoryView = (props) => {
    const styling = styles;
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
                    <HvDialogContent className={styling.updatedMemberProjectNameStyle}>
                        <HvTypography className={styling.changeSnNameStyle}>
                            {t("Projects.MemberModified")}
                        </HvTypography>
                        <HvTypography className={styling.stateStyle}>
                            {user_name}
                        </HvTypography>
                    </HvDialogContent>
                    {members.map((member) => (
                        <HvDialogContent key={member?.user_id} className={styling.updatedMemberStationNameStyle}>
                            {member?.attribute === ROLE_DESC ? (
                                <>
                                    <HvTypography className={styling.stationFieldStyle}>
                                        {t("Projects.RoleDescription")}
                                    </HvTypography>
                                    {renderRoleDescription(member)}
                                </>
                            ) : ("")}
                            {member?.attribute === PROJECT_ROLE ? (
                                <>
                                    <HvTypography className={styling.stationFieldStyle}>
                                        {t("Projects.ProjectAccessRole")}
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

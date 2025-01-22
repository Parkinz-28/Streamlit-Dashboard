import React from "react";
import { useTranslation } from "react-i18next";
import {
    HvTypography, HvDialogContent, HvTooltip, HvOverflowTooltip
} from "@hitachivantara/uikit-react-core";
import { styles } from './styles';
import PropTypes from "prop-types";


const AddedDeletedMemberHistoryView = (props) => {
    const styling = styles;
    const { t } = useTranslation();

    const renderAddedDeletedHistory = (member) => {
        return (
            <>
                {member?.role_desc?.length > 0 ?
                    <HvDialogContent className={styling.projectNameStyle}>
                        <HvTypography className={styling.stationContentStyle}>
                            {t("Projects.RoleDescription")}
                        </HvTypography>
                        <HvTooltip>
                            {member?.role_desc?.length > 30 ?
                                <HvOverflowTooltip data={member?.role_desc} className={styling.oldTitleStyle} /> :
                                <HvTypography className={styling.oldTitleStyle}>{member?.role_desc}</HvTypography>}
                        </HvTooltip>
                    </HvDialogContent> : ""}
                <HvDialogContent className={styling.projectNameStyle}>
                    <HvTypography className={styling.stationContentStyle}>
                        {t("Projects.ProjectAccessRole")}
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
                                {t("Projects.AddedMember")}
                            </HvTypography>
                            <HvTypography className={styling.stateStyle}>
                                {member?.username}
                            </HvTypography>
                        </HvDialogContent>
                        {renderAddedDeletedHistory(member)}
                    </>
                )
            })}
            {props?.auditTracingData?.updated_values?.DeletedMembers?.map((member) => {
                return (
                    <HvDialogContent className={styling.projectNameStyle}>
                        <HvTypography className={styling.stationNameStyle}>
                            {t("Projects.DeletedMember")}
                        </HvTypography>
                        <HvTypography className={styling.stateStyle}>
                            {member?.username}
                        </HvTypography>
                    </HvDialogContent>
                )
            })}
        </>
    )
};

AddedDeletedMemberHistoryView.propTypes = {
    auditTracingData: PropTypes.object
};

export default AddedDeletedMemberHistoryView;

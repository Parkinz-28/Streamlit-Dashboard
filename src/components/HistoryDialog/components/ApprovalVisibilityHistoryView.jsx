import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { approvalVisibilityActions } from "@core/enums";
import PropTypes from "prop-types";
import { styles } from "./styles";

const ApprovalVisibilityHistoryView = (props) => {
    const styling = styles;
    const { t } = useTranslation();
    const { auditTracingData } = props;
    let auditMessage = "";

    switch (auditTracingData.action) {
        case approvalVisibilityActions.VISIBILITY_REQUEST_APPROVED:
            auditMessage = t("Projects.ApproveChangeVisibility");
            break;
        case approvalVisibilityActions.VISIBILITY_REQUEST_REJECTED:
            auditMessage = t("Projects.RejectChangeVisibility");
            break;
        case approvalVisibilityActions.VISIBILITY_REQUEST_CANCELLED:
            auditMessage = t("Projects.CancelChangeVisibility");
            break;
        case approvalVisibilityActions.VISIBILITY_REQUEST_CREATED:
            auditMessage = t("Projects.RequestedChangeVisibility");
            break;
        default:
            auditMessage = "";
    };
    const isDisplayOldNewValue = !(auditTracingData.action === approvalVisibilityActions.VISIBILITY_REQUEST_REJECTED || auditTracingData.action === approvalVisibilityActions.VISIBILITY_REQUEST_CANCELLED);

    return (
        <HvDialogContent className={styling.approvalProjectName}>
            <HvTypography className={styling.approvalResourceName}>
                {auditMessage}
            </HvTypography>
            {
                isDisplayOldNewValue &&
                <>
                    <HvTypography className={styling.approvalOldState}>
                        {auditTracingData?.updated_values?.visibility?.old}
                    </HvTypography>
                    <img alt='' className={styling.approvalNextStyle} src={ICONS.NEXT} />
                    <HvTypography className={styling.approvalState}>
                        {auditTracingData?.updated_values?.visibility?.new}
                    </HvTypography>
                </>
            }
        </HvDialogContent>
    );
};

ApprovalVisibilityHistoryView.propTypes = {
    auditTracingData: PropTypes.object
};

export default React.memo(ApprovalVisibilityHistoryView);

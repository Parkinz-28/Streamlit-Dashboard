import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { makeStyles } from "@mui/styles";
import { ICONS } from "@assets/icons/icons";
import { approvalVisibilityActions } from "@core/enums";
import PropTypes from "prop-types";

const useStyles = makeStyles((theme) => ({
    approvalProjectName: {
        margin: "0px 0px -18px 25px",
        display: "flex"
    },
    approvalResourceName: {
        marginRight: "5px",
        lineHeight: "21px"
    },
    approvalOldState: {
        color: `${theme.hv.palette.atmosphere.atmo5}`,
        textDecoration: "line-through",
        margin: "1px 5px 0px 0px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`
    },
    approvalState: {
        margin: "1px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`
    },
    approvalNextStyle: {
        width: "9px"
    }
}));

const ApprovalVisibilityHistoryView = (props) => {
    const styling = useStyles();
    const { t } = useTranslation();
    const { auditTracingData } = props;
    let auditMessage = "";

    switch (auditTracingData.action) {
        case approvalVisibilityActions.VISIBILITY_REQUEST_APPROVED:
            auditMessage = t("ApproveChangeVisibility");
            break;
        case approvalVisibilityActions.VISIBILITY_REQUEST_REJECTED:
            auditMessage = t("RejectChangeVisibility");
            break;
        case approvalVisibilityActions.VISIBILITY_REQUEST_CANCELLED:
            auditMessage = t("CancelChangeVisibility");
            break;
        case approvalVisibilityActions.VISIBILITY_REQUEST_CREATED:
            auditMessage = t("RequestedChangeVisibility");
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

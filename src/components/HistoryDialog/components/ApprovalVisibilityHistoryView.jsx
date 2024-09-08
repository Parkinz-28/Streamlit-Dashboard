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
    projectNameStyle: {
        margin: "0px 0px -18px 25px",
        display: "flex"
    },
    resourceNameStyle: {
        marginRight: "5px",
        lineHeight: "21px"
    },
    oldStateStyle: {
        color: `${theme.hv.palette.atmosphere.atmo5}`,
        textDecoration: "line-through",
        margin: "1px 5px 0px 0px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`
    },
    stateStyle: {
        margin: "1px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`
    },
    nextStyle: {
        width: "9px"
    }
}));

const ApprovalVisibilityHistoryView = (props) => {
    const styling = useStyles();
    const { t } = useTranslation();
    const { auditTracingData } = props;
    let auditMessage = "";

    if (auditTracingData.action === approvalVisibilityActions.VISIBILITY_REQUEST_APPROVED) {
        auditMessage = t("ApproveChangeVisibility");
    }else if (auditTracingData.action === approvalVisibilityActions.VISIBILITY_REQUEST_REJECTED) {
        auditMessage = t("RejectChangeVisibility");
    }else if (auditTracingData.action === approvalVisibilityActions.VISIBILITY_REQUEST_CANCELLED) {
        auditMessage = t("CancelChangeVisibility");
    }else if (auditTracingData.action === approvalVisibilityActions.VISIBILITY_REQUEST_CREATED) {
        auditMessage = t("RequestedChangeVisibility");
    }else{
        auditMessage = "";
    };

    return (
        <HvDialogContent className={styling.projectNameStyle}>
            <HvTypography className={styling.resourceNameStyle}>
                {auditMessage}
            </HvTypography>
            {
                !(auditTracingData.action === approvalVisibilityActions.VISIBILITY_REQUEST_REJECTED || auditTracingData.action === approvalVisibilityActions.VISIBILITY_REQUEST_CANCELLED) &&
                <>
                    <HvTypography className={styling.oldStateStyle}>
                        {auditTracingData?.updated_values?.visibility?.old}
                    </HvTypography>
                    <img alt='' className={styling.nextStyle} src={ICONS.NEXT} />
                    <HvTypography className={styling.stateStyle}>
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

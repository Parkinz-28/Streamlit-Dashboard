import React from "react";
import { useTranslation } from "react-i18next";
import { HvButton, HvTypography, theme } from "@hitachivantara/uikit-react-core";
import { ICONS } from "@assets/icons/icons";
import PropTypes from "prop-types";
import { REJECTED } from "@core/constants";
import { css } from "@emotion/css";

const styles = {
    pendingApprovalContainer: css({
        display: "flex",
        width: "calc(100% - 30px)",
        padding: "10px", 
        margin: "10px 15px", 
        backgroundColor: theme.colors.atmo2
      }),
      pendingApprovalMessageContainer: css({
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center"
      }),
      approvalUserName: css({
        margin: "0 5px 0 8px",
        "& a": {
          color: theme.colors.primary,
          fontWeight: "bold",
          textDecoration: "none"
        }
      }),
      approvalNameAndText: css({
        display: "flex"
      }),
      approvalButtonSection: css({
        fontSize: "12px",
        fontWeight: "600",
        marginLeft: "auto",
        "& .HvButton-root": {
          padding: "0 10px 0 0"
        },
        display: "flex"
      }),
      approveButton: css({
        color: theme.colors.positive, 
        border: `1px solid ${theme.colors.positive}`
      }),
      rejectButton: css({
        color: theme.colors.negative, 
        border: `1px solid ${theme.colors.negative}`, 
        marginLeft: "5px"
      }),
};

const ApproveReject = (props) => {
    const { t } = useTranslation();
    const styling = styles;
    return (
      <div className={styling.pendingApprovalContainer}>
        <HvTypography className={styling.pendingApprovalMessageContainer}>
          <img alt="user-info" src={ICONS.INFO} />
          <div id={"approval_name_and_text"} className={styling.approvalNameAndText}>
          <span className={styling.approvalUserName}>
            <a href={`mailto:${props?.reuesterEmail}`}>{props?.reuesterName}</a>
            <span>{`${" "}${props?.newStatus}`}</span>
          </span>
          </div>
        </HvTypography>
        <div className={styling.approvalButtonSection}>
          <HvButton variant="secondaryGhost" id="visibility-approve-btn" className={styling.approveButton}
            onClick={() => {
              props?.approveRequest();
              props?.setApproveReject(false);
            }}>
            <img alt="user-info" src={ICONS.TICK_ICON_NOCIRCLE} />
            {t("Buttons.Approve")}
          </HvButton>
          <HvButton variant="secondaryGhost" id="visibility-reject-btn" className={styling.rejectButton}
            onClick={() => {
              props?.setIsDirty(true);
              props?.setApproveReject(false);
              props?.setIsRequestApprove(REJECTED);
            }}>
            <img alt="user-info" src={ICONS.CROSS_ICON_NOCIRCLE} />
            {t("Buttons.Reject")}
          </HvButton>
        </div>
      </div>
    );
};

ApproveReject.propTypes = {
  setIsDirty: PropTypes.bool,
  setApproveReject: PropTypes.bool,
  reuesterEmail: PropTypes.string,
  reuesterName: PropTypes.string,
  newStatus: PropTypes.string,
  approveRequest: PropTypes.function,
  setIsRequestApprove: PropTypes.string
};

export default React.memo(ApproveReject);

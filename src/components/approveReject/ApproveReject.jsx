import React from "react";
import { HvButton, HvTypography } from "@hitachivantara/uikit-react-core";
import { ICONS } from "@assets/icons/icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { PUBLIC } from "@core/constants";

const useStyles = makeStyles((theme) => ({
    pendingApprovalContainer: {
        display: "flex",
        width: "calc(100% - 30px)",
        padding: "10px", 
        margin: "10px 15px", 
        backgroundColor: theme.hv.palette.accent.acce10
      },
      pendingApprovalMessageContainer: {
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center"
      },
      approvalUserName: {
        margin: "0 5px 0 8px",
        "& a": {
          color: theme.hv.palette.accent.acce2,
          fontWeight: "bold",
          textDecoration: "none"
        }
      },
      approvalButtonSection: {
        fontSize: "12px",
        fontWeight: "600",
        marginLeft: "auto",
        "& .HvButton-root": {
          padding: "0 10px 0 0"
        }
      },
      approveButton: {
        color: theme.hv.palette.semantic.sema1, 
        border: `1px solid ${theme.hv.palette.semantic.sema1}`
      },
      rejectButton: {
        color: theme.hv.palette.semantic.sema4, 
        border: `1px solid ${theme.hv.palette.semantic.sema4}`, 
        marginLeft: "5px"
      },
}));
const ApproveReject = (props) => {
    const { t } = useTranslation();
    const styling = useStyles();
    const status = props?.newStatus?.toLowerCase() ?? PUBLIC
    
    return (
        <div className={styling.pendingApprovalContainer}>
        <HvTypography className={styling.pendingApprovalMessageContainer}>
          <img alt="user-info" src={ICONS.INFO} />
          <span className={styling.approvalUserName}>
            <a href={`mailto:${props?.reuesterEmail}`}>{props?.reuesterName}</a>
          </span>
          <span>{`${t("RequestProjectMsg")} ${status}.`}</span>
        </HvTypography>
          <div className={styling.approvalButtonSection}>
          <HvButton category="ghost" id="visibility-approve-btn" className={styling.approveButton} 
          onClick={() =>{ 
           props?.approveRequest();
           props?.setApproveReject(false);
            }}>
            <img alt="user-info" src={ICONS.TICK_ICON_NOCIRCLE} />
            {t("Approve")}
          </HvButton>
          <HvButton category="ghost" id="visibility-reject-btn" className={styling.rejectButton} 
          onClick={() => {
           props?.setIsDirty(true);
           props?.setApproveReject(false);
          }}>
            <img alt="user-info" src={ICONS.CROSS_ICON_NOCIRCLE}/>
            {t("Reject")}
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
    approveRequest: PropTypes.function
  };
  export default React.memo(ApproveReject);
import React from "react";
import PropTypes from "prop-types";
import { HvTypography, theme } from "@hitachivantara/uikit-react-core";
import { Add } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { taskExecutionStatus } from "@core/enums";
import { useSelector } from "react-redux";

import { ICONS } from "@assets/icons/icons";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { css } from "@emotion/css";

const EmptyVariableInput = (props) => {
  const { t } = useTranslation();
  const styles = {
    emptyContentStyles: css({
      alignItems: "center",
      display: "flex",
      flexDirection: "column",
      height: "260px",
    }),
    imageStyles: css({
      display: "flex",
      justifyContent: "center",
      marginTop: "50px",
    }),
    buttonStyles: css({
      border: `1px solid ${theme.colors.primary}`,
      borderRadius: "2px",
    }),
    btnDisplayNone: css({
      display:"none"
    }),
    textStyles: css({
      fontWeight: "bold",
      fontSize: "10px",
      color: theme.colors.secondary_60,
      padding: "20px",
    }),
    buttonTextStyles: css({
    }),
  };
  const classes = styles;
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  return (    
    <div className={classes.emptyContentStyles}>
      <div className={classes.imageStyles}>
        <img alt="" src={ICONS.NOVARIABLE} />
      </div>
      <HvTypography className={classes.textStyles}>
        {t("NoVariable")}
      </HvTypography>
      <HvButtonWrapper {...AccessData.formaulaBindingAccess} accessType={AccessType.enablement}
        id="new-variable-btn"
        startIcon={<Add color={theme.colors.secondary_60} />}
        variant="primarySubtle"
        className={props.isProjectArchived || isViewerRole || props.currentNodeStatus === taskExecutionStatus.Success || props.currentNodeStatus === taskExecutionStatus.Failed ?classes.btnDisplayNone:classes.buttonStyles} 
        onClick={props.addVariableClickHandler}
      >
          {`${t("NewVariable")}`}
      </HvButtonWrapper>
    </div>
  );
};
EmptyVariableInput.propTypes = {
  currentNodeStatus: PropTypes.bool,
  isProjectArchived: PropTypes.bool,
};

EmptyVariableInput.defaultProps = {
  currentNodeStatus: false,
  isProjectArchived: false
};
export default React.memo(EmptyVariableInput);

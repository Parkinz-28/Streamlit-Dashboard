import React from "react";
import PropTypes from "prop-types";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import { Add } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { makeStyles, useTheme } from "@mui/styles";
import { taskExecutionStatus } from "@core/enums";
import { useSelector } from "react-redux";

import { ICONS } from "@assets/icons/icons";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";

const EmptyVariableInput = (props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const useStyles = makeStyles((theme) => ({
    emptyContentStyles: {
      alignItems: "center",
      display: "flex",
      flexDirection: "column",
      height: "260px",
    },
    imageStyles: {
      display: "flex",
      justifyContent: "center",
      marginTop: "50px",
    },
    buttonStyles: {
      border: `1px solid ${theme.hv.palette.accent.acce6}`,
      borderRadius: "2px",
    },
    btnDisplayNone: {
      display:"none"
    },
    textStyles: {
      fontWeight: "bold",
      fontSize: "10px",
      color: theme.hv.palette.atmosphere.atmo8,
      padding: "20px",
    },
    buttonTextStyles: {
      color: theme.hv.palette.accent.acce6,
    },
  }));
  const classes = useStyles();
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
        startIcon={<Add color={theme.hv.palette.accent.acce8} />}
        variant="secondary"
        className={props.isProjectArchived || isViewerRole || props.currentNodeStatus === taskExecutionStatus.Success || props.currentNodeStatus === taskExecutionStatus.Failed ?classes.btnDisplayNone:classes.buttonStyles} 
        onClick={props.addVariableClickHandler}
      >
        <HvTypography variant="body" className={classes.buttonTextStyles}>
          {`${t("NewVariable")}`}
        </HvTypography>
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

import React from "react";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { HvTooltip, HvTypography } from "@hitachivantara/uikit-react-core";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import PropTypes from "prop-types";

const ValidationErrorIcon = ({isSourceDeleted}) => {
  const classes = fileInputOutputStyles;
  const { t } = useTranslation();

  const getToolTip = (
    <div className={classes.ttMessage}>
      <HvTypography variant="caption1" className={classes.ttHeaderStyles}>{t("ControlPanel.SourceNotFound")}</HvTypography>
      <HvTypography variant="caption2" className={classes.ttBodyTextStyles}>{t("ControlPanel.SourceNotFoundText")}</HvTypography>
    </div>
  );

  return (
    <div className={classes.toolTip}>
      {isSourceDeleted &&
        (
          <HvTooltip title={getToolTip}>
            <img id={"warning-file-name-empty"} alt="warning-icon" src={ICONS.WARNINGTRIANGLE} />
          </HvTooltip>
        )
      }
    </div>
  );
};

ValidationErrorIcon.propTypes = {
  isSourceDeleted: PropTypes.bool
};

export default ValidationErrorIcon;

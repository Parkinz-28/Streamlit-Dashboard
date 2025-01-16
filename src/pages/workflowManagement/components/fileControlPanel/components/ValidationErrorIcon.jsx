import React from "react";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { Caution } from "@hitachivantara/uikit-react-icons";
import { HvTooltip, HvTypography } from "@hitachivantara/uikit-react-core";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import PropTypes from "prop-types";

const ValidationErrorIcon = ({isValid}) => {
  const classes = fileInputOutputStyles;
  const { t } = useTranslation();

  const getToolTip = (
    <div>
      <div className={classes.ttHeaderStyles}>
        <Caution />
        <HvTypography variant="title3">{t("DataValidation")}</HvTypography>
      </div>
      <div className={classes.ttBodyStyles}>
        <HvTypography
          className={classes.ttBodyTextStyles}
        >
          {t("FileNameRequired")}
        </HvTypography>
      </div>
    </div>
  );

  return (
    <div className={classes.toolTip}>
      {isValid &&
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
  isValid: PropTypes.bool
};

export default ValidationErrorIcon;

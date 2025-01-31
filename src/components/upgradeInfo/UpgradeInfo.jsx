import { HvTooltip, HvTypography } from "@hitachivantara/uikit-react-core";
import { ICONS } from "@assets/icons/icons";
import React from "react";
import { css } from "@emotion/css";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";

 const styles = {
    taskGroupTitle: css({
      paddingBottom: "10px",
      marginRight: "5px"
    })
  };

const UpgradeInfo = ({latestVersionAvailable, taskName, currentVersionNum}) => {
  const classes = styles;
  const { t } = useTranslation();
  return (
    <HvTooltip
      title={
        <div>
          <HvTypography
            variant="label"
            aria-label="Upgrade"
            className={classes.taskGroupTitle}
          >
            {t("ControlPanel.UpgradeAvailable")}: {taskName}{" "}
            {latestVersionAvailable}
          </HvTypography>
          <HvTypography variant="body">
            {t("ControlPanel.CurrentVersion")}: {taskName} {t("Global.v")}
            {currentVersionNum}
          </HvTypography>
        </div>
      }
      placement="bottom"
    >
      <img alt="" src={ICONS.UPGRADE} />
    </HvTooltip>
  );
};
UpgradeInfo.propTypes = {
  latestVersionAvailable : PropTypes.string,
  taskName : PropTypes.string,
  currentVersionNum : PropTypes.string
}
export default UpgradeInfo;

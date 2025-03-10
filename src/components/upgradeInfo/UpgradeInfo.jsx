import { HvTooltip, HvTypography } from "@hitachivantara/uikit-react-core";
import { ICONS } from "@assets/icons/icons";
import React from "react";
import { css } from "@emotion/css";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import { AccessData } from "@core/controlAccessIds";

 const styles = {
    taskGroupTitle: css({
      paddingBottom: "10px",
      marginRight: "5px"
    })
  };

const UpgradeInfo = ({taskName, currentVersionNum, latestVersion}) => {
  const classes = styles;
  const { t } = useTranslation();
  const { getControlPermissionWithoutContextOutdated }=useControlPermissionService();
  const hasPanelAccess  = getControlPermissionWithoutContextOutdated(AccessData.inputPanelAccess.accessId);

  if (!hasPanelAccess) {
    return null;
  }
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
            {latestVersion}
          </HvTypography>
          <HvTypography variant="body">
            {t("ControlPanel.CurrentVersion")}: {taskName} {t("Global.v")}
            {currentVersionNum}
          </HvTypography>
        </div>
      }
      placement="bottom"
    >
      <img alt="" src={ICONS.UPGRADE} id="upgrade-info-btn" />
    </HvTooltip>
  );
};
UpgradeInfo.propTypes = {
  taskName : PropTypes.string,
  currentVersionNum : PropTypes.string,
  latestVersion: PropTypes.string
}
export default UpgradeInfo;

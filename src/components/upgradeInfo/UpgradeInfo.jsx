import { HvTooltip, HvTypography } from "@hitachivantara/uikit-react-core";
import { ICONS } from "@assets/icons/icons";
import React from "react";
import { css } from "@emotion/css";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { useSelector } from "react-redux";

 const styles = {
    taskGroupTitle: css({
      paddingBottom: "10px",
      marginRight: "5px"
    })
  };

const UpgradeInfo = ({taskName, currentVersionNum, hasPanelAccess}) => {
  const classes = styles;
  const { t } = useTranslation();
  const latestVersionAvailable = useSelector((state) => state.workspaceStore.canvas.selectedNode.latestVersionAvailable);
  const isTaskUpgradeNotAllowed = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration?.isTaskUpgradeNotAllowed)
  const isUpgradeInfoVisibilityAllowed = latestVersionAvailable && hasPanelAccess && !isTaskUpgradeNotAllowed;
  if (!isUpgradeInfoVisibilityAllowed) {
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
  hasPanelAccess : PropTypes.boolean,
  taskName : PropTypes.string,
  currentVersionNum : PropTypes.string
}
export default UpgradeInfo;

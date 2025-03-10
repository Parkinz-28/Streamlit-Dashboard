import React from 'react';
import { Info } from "@hitachivantara/uikit-react-icons";
import { HvTooltip, HvTypography, theme } from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import { css } from "@emotion/css";
import UpgradeInfo from '@components/upgradeInfo/UpgradeInfo';


const styles = {
  popperStyle: css({
    boxShadow: "0 2px 12px rgb(65 65 65 / 12%)",
    padding: 15,
    borderRadius: 4,
    width: 255,
    backgroundColor: theme.colors.atmo1,
  }),
  taskGroupTitle: css({
    paddingBottom: 10,
  }),
  versionGroup: css({
    paddingTop: "5px",
  }),
};

function NodeInfoTooltip({ isModifiedDataModel }) {

  const { t } = useTranslation();
  const classes = styles;
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const latestVersionAvailable = useSelector((state) => state.gatorStore.latestVersionAvailable)
  return (
    <>
      <HvTooltip
        title={
          <div>
            <HvTypography
              className={classes.taskGroupTitle}
              variant="label"
            >
              {t("ControlPanel.DerivedFrom")}: {selectedTaskNodeDetails?.data?.taskName} {isModifiedDataModel && <span>({t("ControlPanel.Modified")})</span>}
            </HvTypography>
            <HvTypography variant="body">
              {selectedTaskNodeDetails?.data?.description}
            </HvTypography>
            <HvTypography
              className={classes.versionGroup}
              variant="body"
            >
              {t("Global.version")} {selectedTaskNodeDetails?.data?.version}
            </HvTypography>
          </div>
        }
        placement='bottom'
      >
        <Info />
      </HvTooltip>
      {latestVersionAvailable && !isModifiedDataModel && 
        <UpgradeInfo 
          latestVersion = {latestVersionAvailable}
          taskName = {selectedTaskNodeDetails?.data?.taskName} 
          currentVersionNum = {selectedTaskNodeDetails?.data?.version}/>
      }
  </>  
  )
}

export default React.memo(NodeInfoTooltip);

NodeInfoTooltip.propTypes = {
  isModifiedDataModel: PropTypes.bool
};

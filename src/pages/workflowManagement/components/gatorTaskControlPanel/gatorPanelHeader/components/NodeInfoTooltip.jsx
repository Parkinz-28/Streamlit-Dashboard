import React, { useState, useRef } from 'react';
import { Info } from "@hitachivantara/uikit-react-icons";
import { HvButton, HvTypography, theme } from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Popper } from '@mui/material';
import { useLazyQuery } from '@apollo/client';
import PropTypes from 'prop-types';
import { css } from "@emotion/css";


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
  const [showTooltip, setShowTooltip] = useState(false);
  const ref = useRef(null);
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  
  return (
    <>
      <HvButton
        variant="semantic"
        icon
        aria-label="Info"
        ref={ref}
        onMouseLeave={() => setShowTooltip(false)}
        onMouseOver={() => setShowTooltip(true)}
      >
        <Info />
      </HvButton>
      <Popper
        open={showTooltip}
        anchorEl={ref.current}
        placement="bottom-start"
        className={classes.popperStyle}
        modifiers={[
          {
            name: "flip",
            enabled: true,
            options: {
              altBoundary: false,
              rootBoundary: "viewport",
              padding: 8,
            },
          },
        ]}
      >
        <HvTypography
          className={classes.taskGroupTitle}
          variant="label"
        >
          {t("DerivedFrom")}: {selectedTaskNodeDetails?.data?.taskName} {isModifiedDataModel && <span>({t("Modified")})</span>}
        </HvTypography>
        <HvTypography variant="body">
          {selectedTaskNodeDetails?.data?.description}
        </HvTypography>
        <HvTypography
          className={classes.versionGroup}
          variant="body"
        >
          {t("version")} {selectedTaskNodeDetails?.data?.version} 
        </HvTypography>
      </Popper>
    </>
  )
}

export default React.memo(NodeInfoTooltip);

NodeInfoTooltip.propTypes = {
  isModifiedDataModel: PropTypes.bool
};

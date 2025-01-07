import React, { useState } from "react";
import { css } from "@emotion/css";
import { HvTooltip } from "@hitachivantara/uikit-react-core";
import PropTypes from "prop-types";

const styles = {
  outdatedNodeCircle: css({
    position: "absolute",
    height: "12px",
    width: "12px",
    top: "-4px",
    right: "-4px",
    borderRadius: "50%"
  }),
  toolTipContainer: css({
    width: "245px",
    display: "flex",
    flexDirection: "column"
  })
};

/**
 * This is the component used for badges in the node
 */
const NodeBadge = ({badgeColor, children}) => {
  const [showBanner, setShowBanner] = useState(false);
  const classes = styles;

  const handleClickInfoLeave = () => setShowBanner(false);
  const handleClickInfoEnter = () => setShowBanner(true);

  /**
   * Tooltip messaage construction
   */
  const renderTooltipMessage = (
    <div className={classes.toolTipContainer}>
      { children }
    </div>
  );

  return (
    <HvTooltip
      title={renderTooltipMessage}
      onMouseLeave={handleClickInfoLeave}
      onMouseOver={handleClickInfoEnter}
      open={showBanner}
    >
      <span
        style={{ backgroundColor: badgeColor }}
        className={classes.outdatedNodeCircle}
      ></span>
    </HvTooltip>
  );
};

NodeBadge.propTypes = {
  badgeColor: PropTypes.string,
  children: PropTypes.node
};

export default NodeBadge;

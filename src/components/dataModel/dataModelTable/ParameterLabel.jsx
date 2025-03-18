import React from "react";
import { HvOverflowTooltip, HvTooltip, HvTypography } from "@hitachivantara/uikit-react-core";
import { Info } from "@hitachivantara/uikit-react-icons";
import styles from "./styles";
import { CONTROL_PANEL_ID } from "@core/constants";
import PropTypes from "prop-types";

const ParameterLabel = ({ displayName, description }) => {

  return (
    <div data-automation-tag="parameter-display-name" className={styles.parameterDisplayName}>
      <HvOverflowTooltip data={displayName} />
      <HvTooltip 
        containerId={CONTROL_PANEL_ID} 
        title={<HvTypography data-automation-tag={"paramter-displayName-tooltip"}>{description}</HvTypography>} 
        placement="top-start"
      >
        <Info className="parameter-description-trigger"/>
      </HvTooltip>
    </div>
  );
};

ParameterLabel.propTypes = {
  displayName: PropTypes.string,
  description: PropTypes.string
};

export default React.memo(ParameterLabel);
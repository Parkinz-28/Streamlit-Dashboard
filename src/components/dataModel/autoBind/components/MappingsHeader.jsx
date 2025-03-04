import React from 'react';
import { useTranslation } from "react-i18next";
import { HvGrid, HvLoading, HvTypography } from "@hitachivantara/uikit-react-core";
import { AccordionSummary } from "@mui/material";
import { Down } from "@hitachivantara/uikit-react-icons";
import SubMaps from './SubMaps';
import PropTypes from 'prop-types';
import styles from "./styles";

const MappingsHeader = ({ handleExpandChange, handleDropdownSelection, subMapsLoading }) => {
  const { t } = useTranslation();
  const classes = styles;

  if (subMapsLoading) {
    return <HvLoading></HvLoading>;
  }
  
  return (
    <AccordionSummary
      expandIcon={<Down data-automation-tag = "panel-header-down-icon" onClick={handleExpandChange} />}
      tabIndex={-1}
      className={classes.accordionContainer}
      classes={{ root: classes.rootSummary }}
    >
      <HvGrid container spacing={0} onClick={handleExpandChange}>
        <HvGrid item md={12} lg={12} xl={12}>
          <HvTypography className={classes.parameterText}>{t('ControlPanel.Parameters')}</HvTypography>
        </HvGrid>
      </HvGrid>
      <SubMaps onDropdownSelection={handleDropdownSelection} />
    </AccordionSummary>
  );
};

MappingsHeader.propTypes = {
  handleExpandChange: PropTypes.func.isRequired,
  handleDropdownSelection: PropTypes.func.isRequired,
  subMapsLoading: PropTypes.bool.isRequired,
};

export default MappingsHeader;

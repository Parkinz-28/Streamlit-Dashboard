import React from 'react';
import {
  HvGrid,
  theme,
  HvCheckBox
} from "@hitachivantara/uikit-react-core";
import { css } from '@emotion/css';
import PropTypes from 'prop-types';

const styling = {
  checkBoxContainer: css({
    borderBottom: `1px solid ${theme.colors.atmo4}`,
    padding: "5px 16px 5px 16px",
  })
};

function ParameterCheckbox({ parameter, selected, disabled, parameterCheckboxChange }) {
  return (
    <HvGrid
      item
      md={12}
      lg={12}
      xl={12}
      className={styling.checkBoxContainer}
    >
      <HvCheckBox 
        label={parameter.displayName}
        checked={!!selected}
        disabled={!!disabled}
        onChange={(e) => {
          parameterCheckboxChange(parameter);
        }}
      />
    </HvGrid>
  );
}

export default React.memo(ParameterCheckbox);

ParameterCheckbox.propTypes = {
  parameter: PropTypes.object,
  selected: PropTypes.bool,
  disabled: PropTypes.bool,
  parameterCheckboxChange: PropTypes.func
};
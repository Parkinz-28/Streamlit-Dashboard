import React from 'react';
import {
  HvGrid,
  theme,
  HvCheckBox,
  HvWarningText,
  HvTypography
} from "@hitachivantara/uikit-react-core";
import { css } from '@emotion/css';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

const styling = {
  checkBoxContainer: css({
    borderBottom: `1px solid ${theme.colors.atmo4}`,
    padding: "5px 16px 5px 16px",
  })
};

function ParameterCheckbox({ parameter, selected, disabled, parameterCheckboxChange, error, preventParameterSelection }) {

  const { t } = useTranslation();

  return (
    <HvGrid item md={12} lg={12} xl={12} className={styling.checkBoxContainer}>
      {( !preventParameterSelection && <HvCheckBox
          label={parameter.displayName}
          checked={!!selected}
          disabled={!!disabled}
          onChange={(e) => {
            parameterCheckboxChange(parameter);
          }}
        />
      )}

      {( preventParameterSelection && <HvTypography variant={"secondarySubtle"} > {parameter.displayName} </HvTypography> )}

      {
        error &&
        <HvWarningText disableAdornment disableBorder isVisible>
          {t('MinMaxDialog.ParameterNonUniqueError')}
        </HvWarningText>
      }

    </HvGrid>
  );
}

export default React.memo(ParameterCheckbox);

ParameterCheckbox.propTypes = {
  parameter: PropTypes.object,
  selected: PropTypes.bool,
  disabled: PropTypes.bool,
  parameterCheckboxChange: PropTypes.func,
  error: PropTypes.bool,
  preventParameterSelection: PropTypes.bool
};
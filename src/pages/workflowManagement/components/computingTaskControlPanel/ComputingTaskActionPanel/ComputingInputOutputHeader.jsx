import {
  HvTypography,
  HvGrid,
} from "@hitachivantara/uikit-react-core";
import { css } from "@emotion/css";
import { CSS_MMNT_CONFIG } from "@core/constants";
import PropTypes from "prop-types";
import React from "react";

const ComputingInputOutputHeader = (props) => {
  const {inputOutputConfigData} = props;
  const styles = {
    inputHeader:css({
      paddingRight: '1px',
      minHeight: '34px',
      display: 'flex',
      alignItems: 'center',
      marginLeft: '8px',
      '& > :first-child':{
        flex: 'auto'
      }
    }),
    inputHeaderContent:css({
      fontWeight: '600',
      lineHeight: '18px',
      letterSpacing: '0.36px'
    })
  };

  const classes = styles;
  const defaultWidthOfColumn = 120;

  return (
    <HvGrid item md={12} lg={12} xl={12} className={classes.inputHeader}>
      {inputOutputConfigData?.map((data) => {
        return (
          <div key={data?.title} style={{ width: CSS_MMNT_CONFIG[data?.property]?.width || defaultWidthOfColumn }}>
            <HvTypography className={classes.inputHeaderContent}>
              {data?.title}
            </HvTypography>
          </div>
        );
      })}
    </HvGrid>
  );
};

ComputingInputOutputHeader.propTypes = {
  inputOutputConfigData: PropTypes.array
};

export default React.memo(ComputingInputOutputHeader);

import React from 'react';
import { HvContainer, theme } from "@hitachivantara/uikit-react-core";
import Popper from "@mui/material/Popper";

import {
  SIMPLE_POPPER,
  FLIP,
  RIGHT_START,
  VIEWPORT,
} from "@core/constants";
import { css } from '@emotion/css';

const styles = {
  panel: css({
    backgroundColor: theme.colors.atmo1,
    width: "220px",
    height: "auto",
    padding: "20px !important",
    "& .HvCheckBoxGroup-root": {
      width: "100%",
    },
  }),
  popperStyle: css({
    boxShadow: `0 2px 12px ${theme.colors.shad1}`,
  }),
};

function PopperComponent(props) {
  const anchorE1 = Boolean(props.anchorEl);
  const pageStyles = styles;
  return (
    <Popper
      id={props.anchorEl ? { SIMPLE_POPPER } : undefined}
      open={anchorE1}
      placement={RIGHT_START}
      anchorEl={props.anchorEl}
      className={pageStyles.popperStyle}
      modifiers={[
        {
          name: FLIP,
          enabled: true,
          options: {
            altBoundary: false,
            rootBoundary: { VIEWPORT },
            padding: 8,
          },
        },
      ]}
    >
      <HvContainer className={pageStyles.panel}>{props.children}</HvContainer>
    </Popper>
  );
}

export default React.memo(PopperComponent);

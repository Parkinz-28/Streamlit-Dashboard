import { makeStyles } from "@mui/styles";
import { HvContainer } from "@hitachivantara/uikit-react-core";
import Popper from "@mui/material/Popper";
import {
  SIMPLE_POPPER,
  FLIP,
  RIGHT_START,
  VIEWPORT,
} from "./../../core/constants";
import React from "react";

const useStyles = makeStyles((theme) => ({
  panel: {
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    width: "210px",
    height: "auto",
    padding: "20px",
    "& .HvCheckBoxGroup-root": {
      width: "100%",
    },
  },
  popperStyle: {
    boxShadow: `0 2px 12px ${theme.hv.palette.shadow.shad1}`,
  },
}));

function PopperComponent(props) {
  const anchorE1 = Boolean(props.anchorEl);
  const pageStyles = useStyles();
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

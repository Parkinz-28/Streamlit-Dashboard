import React from "react";
import { useTheme } from "@mui/styles";
import PropTypes from "prop-types";

import { taskStatusEnum } from "@core/enums";

const StateIconView = (props) => {
  const theme = useTheme();
  let fillColor;
  if (props.type === taskStatusEnum.Draft) {
    fillColor = "";
  } else if (props.type === taskStatusEnum.Active) {
    fillColor = theme.hv.palette.accent.acce2;
  } else if (props.type === taskStatusEnum.Disabled) {
    fillColor = theme.hv.palette.atmosphere.atmo4;
  }
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="0.5"
        y="0.5"
        width="9"
        height="9"
        rx="4.5"
        fill={fillColor}
        stroke={theme.hv.palette.atmosphere.atmo4}
      />
    </svg>
  );
};
StateIconView.propTypes = {
  Type: PropTypes.string,
};

export default React.memo(StateIconView);

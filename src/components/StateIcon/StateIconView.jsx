import React from "react";
import PropTypes from "prop-types";

import { taskStatusEnum } from "@core/enums";
import { theme } from "@hitachivantara/uikit-react-core";

const StateIconView = (props) => {
  let fillColor;
  if (props.type === taskStatusEnum.Draft) {
    fillColor = "";
  } else if (props.type === taskStatusEnum.Active) {
    fillColor = theme.colors.primary;
  } else if (props.type === taskStatusEnum.Disabled) {
    fillColor = theme.colors.atmo4;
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
        stroke={theme.colors.atmo4}
      />
    </svg>
  );
};
StateIconView.propTypes = {
  Type: PropTypes.string,
};

export default React.memo(StateIconView);

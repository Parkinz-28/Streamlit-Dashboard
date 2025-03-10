import React from "react";
import PropTypes from "prop-types";

const IntNodeSvg = (props) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="48"
      height="48"
      viewBox="0 0 32 32"
      fill="none"
      className={props.className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.1141 16L8.84634 17.2678L9.55344 17.9749L12.0283 15.5L9.55348 13.0252L8.84637 13.7323L10.1141 15L7.07861 15L7.07861 16L10.1141 16Z"
        fill="#FBFCFC"
      />
      <path d="M16 12H20V13H16V12Z" fill="#FBFCFC" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M22 10H14V21H22V10ZM13 9V22H23V9H13Z"
        fill="#FBFCFC"
      />
      <path d="M16 15H20V16H16V15Z" fill="#FBFCFC" />
      <path d="M16 18H18V19H16V18Z" fill="#FBFCFC" />
    </svg>
  );
};

IntNodeSvg.propTypes = {
  className: PropTypes.string,
};

export default React.memo(IntNodeSvg);

import React from "react";
import PropTypes from "prop-types";

const AggNodeSvg = (props) => {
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
        d="M23.0319 16L21.7641 17.2678L22.4712 17.9749L24.9461 15.5L22.4713 13.0252L21.7642 13.7323L23.0319 15L19.9964 15L19.9964 16L23.0319 16Z"
        fill="#FBFCFC"
      />
      <path d="M12 12H16V13H12V12Z" fill="#FBFCFC" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18 10H10V21H18V10ZM9 9V22H19V9H9Z"
        fill="#FBFCFC"
      />
      <path d="M12 15H16V16H12V15Z" fill="#FBFCFC" />
      <path d="M12 18H14V19H12V18Z" fill="#FBFCFC" />
    </svg>
  );
};

AggNodeSvg.propTypes = {
  className: PropTypes.string,
};

export default React.memo(AggNodeSvg);

import React from "react";

const AggNodeSvg = (props) => {
  return (
    <svg width="60" height="61" viewBox="-21 -18 60 70" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fill-rule="evenodd" clip-rule="evenodd" d="M30.0663 15.165L27.6893 17.5421L29.0151 18.8679L33.6555 14.2275L29.0152 9.58718L27.6893 10.913L30.0663 13.29L22.4998 13.29L22.4998 15.165L30.0663 15.165Z" fill="#FBFCFC" />
      <path d="M4.6875 7.4375H15.9375V9.3125H4.6875V7.4375Z" fill="#FBFCFC" />
      <path fill-rule="evenodd" clip-rule="evenodd" d="M18.75 2.75H1.875V25.25H18.75V2.75ZM0 0.875V27.125H20.625V0.875H0Z" fill="#FBFCFC" />
      <path d="M4.6875 13.0625H15.9375V14.9375H4.6875V13.0625Z" fill="#FBFCFC" />
      <path d="M4.6875 18.6875H10.3125V20.5625H4.6875V18.6875Z" fill="#FBFCFC" />
    </svg>
  );
};

export default React.memo(AggNodeSvg);
import { useTheme } from "@mui/styles";
import React from "react";

const AggNodeSvg = (props) => {
  const theme = useTheme();
    return (
        <svg
        width="60"
        height="61"
        viewBox="0 0 60 61"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M20.6918 31.665L18.3148 34.042L19.6406 35.3678L24.281 30.7275L19.6407 26.0871L18.3148 27.413L20.6918 29.79L13.1253 29.79L13.1253 31.665L20.6918 31.665Z"
          fill="#FBFCFC"
        />
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M22.5 21.125H37.5C38.5355 21.125 39.375 21.9645 39.375 23V38C39.375 39.0355 38.5355 39.875 37.5 39.875H22.5C21.4645 39.875 20.625 39.0355 20.625 38H18.75C18.75 40.0711 20.4289 41.75 22.5 41.75H37.5C39.5711 41.75 41.25 40.0711 41.25 38V23C41.25 20.9289 39.5711 19.25 37.5 19.25H22.5C20.4289 19.25 18.75 20.9289 18.75 23H20.625C20.625 21.9645 21.4645 21.125 22.5 21.125Z"
          fill="#FBFCFC"
        />
        <path
          d="M28.125 25.8125H35.625V27.6875H28.125V25.8125Z"
          fill="#FBFCFC"
        />
        <path
          d="M28.125 29.5625H35.625V31.4375H28.125V29.5625Z"
          fill="#FBFCFC"
        />
        <path
          d="M28.125 33.3125H33.75V35.1875H28.125V33.3125Z"
          fill="#FBFCFC"
        />
      </svg>
  );
};

export default AggNodeSvg;
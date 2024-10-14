import React from "react";
import { makeStyles } from "@mui/styles";
const Separator = (props) => {
  let useStyles = makeStyles((theme) => ({
    strokeColor: {
      stroke: theme.hv.palette.accent.acce1,
    },
  }));
  const classes = useStyles();
  return (
    <svg
      width="2"
      height="20"
      viewBox="0 0 2 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M1 0L1 20" className={classes.strokeColor} />
    </svg>
  );
};

export default React.memo(Separator);

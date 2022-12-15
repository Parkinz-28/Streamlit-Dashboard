import React, { memo } from "react";
import { Handle } from "reactflow";
import { makeStyles } from "@mui/styles";
import { HvTypography } from "@hitachivantara/uikit-react-core";

const useStyles = makeStyles((theme) => ({
  nodeWrapper: {
  width: "60px",
  lineHeight: "60px",
  fontSize: "6px",
  textAlign: "center",
  backgroundColor: `${theme.hv.palette.accent.acce2}`,
  borderRadius: "10%",
  },
	iconWrapper: {
    width: "35px",
    verticalAlign: "middle"
	},
  rightHandleWrapper: {
    width: "10px",
    height: "10px",
    right: "-5px"

  },
  leftHandleWrapper: {
    width: "7px",
    height: "14px",
    borderRadius: "inherit"
  },
  labelWrapper: {
    position: "absolute",
    width: "100%"
  }
}));


export default memo(({ data, selected }) => {
  const classes = useStyles();
  return (
    <div className={classes.nodeWrapper} selected={selected}>
      <img src={data.icon} className={classes.iconWrapper} alt={"nodeIcon"}/>
      <Handle className={classes.leftHandleWrapper} type="target" position="left" />
      <Handle className={classes.rightHandleWrapper} type="source" position="right" />
      <HvTypography variant="vizText" className={classes.labelWrapper}>{data.label}</HvTypography>
    </div>
  );
});

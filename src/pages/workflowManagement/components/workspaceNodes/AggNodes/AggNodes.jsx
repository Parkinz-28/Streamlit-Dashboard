import React, { memo } from "react";
import { Handle } from "reactflow";
import { makeStyles } from "@mui/styles";
import TaskNodeSvg from "../TaskNodeSvg";
import useAggNodes from "./useAggNodes";

const useStyles = makeStyles((theme) => ({
  notExecutedStyle: {
    width: "60px",
    lineHeight: "60px",
    fontSize: "6px",
    textAlign: "center",
    backgroundColor: `${theme.hv.palette.atmosphere.atom6}`,
    borderRadius: "10%",
    "&:hover": {
      backgroundColor: `${theme.hv.palette.atmosphere.atmo4}`,
    },
    "& $labelWrapper": {
      marginTop: "4px",
    },
  },
  iconWrapper: {
    width: "35px",
    verticalAlign: "middle",
  },
  rightHandleWrapper: {
    width: "10px",
    height: "10px",
    right: "-7px",
  },
  leftHandleWrapper: {
    width: "7px",
    height: "14px",
    borderRadius: "inherit",
  },
  labelWrapper: {
    position: "absolute",
    width: "200%",
    top: "62px",
    left: "-28px",
    textAlign: "center",
    backgroundColor: "transparent",
    resize: "none",
    border: "none",
    outline: "none",
    fontSize: "12px",
    fontWeight: "600",
    lineHeight: "16px",
    fontFamily: "unset",
    overflow: "hidden",
  },
  selectedNotExecutedNode: {
    boxShadow: `rgba(0, 0, 0, 0.16) 0px 1px 4px, rgb(65, 65, 65,0.5) 0px 0px 0px 5px`,
    "& $labelWrapper": {
      marginTop: "4px",
    },
  },
  inputBorder: {
    border: `1px solid${theme.hv.palette.atmosphere.atmo5}`,
  },
  borderNone: {
    border: "none",
  },

  nodeWrapper: {
    position: "relative",
  },
  activeStatus: {
    backgroundColor: theme.hv.palette.semantic.sema1,
    "&:hover": {
      backgroundColor: theme.hv.palette.semantic.hover.sema1,
    },
  },
  notActiveStatus: {
    backgroundColor: theme.hv.palette.semantic.sema3,
    "&:hover": {
      backgroundColor: theme.hv.palette.semantic.hover.sema3,
    },
  },
}));

const AggNodes = (props) => {
  const classes = useStyles();
  const { statusData, statusLoading } = useAggNodes(props);
  return (
    <>
      {!statusLoading && (
        <div
          className={`${classes.notExecutedStyle} ${classes.nodeWrapper} ${
            statusData !== undefined &&
            props?.data?.agrInteNode &&
            statusData?.fn_list_of_available_study_integrator[0]?.is_latest
              ? classes.activeStatus
              : statusData !== undefined &&
                props?.data?.agrInteNode &&
                !statusData?.fn_list_of_available_study_integrator[0]?.is_latest
              ? classes.notActiveStatus
              : classes.activeStatus
          }`}
        >
          <TaskNodeSvg nodeType={props?.type} className={classes.iconWrapper} />
          <Handle
            className={classes.leftHandleWrapper}
            type="target"
            position="left"
            onClick={(e) => e.stopPropagation()}
          />
          <Handle
            className={classes.rightHandleWrapper}
            type="source"
            position="right"
            onClick={(e) => e.stopPropagation()}
          />
          <textarea
            className={`${classes.labelWrapper} ${classes.borderNone}`}
            value={props.data.label}
            disable={true}
          />
        </div>
      )}
    </>
  );
};

export default memo(AggNodes);

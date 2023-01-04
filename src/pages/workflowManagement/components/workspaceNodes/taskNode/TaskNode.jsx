import React, { memo } from "react";
import { Handle } from "reactflow";
import { makeStyles } from "@mui/styles";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import useTaskNode from "./useTaskNode";
import TaskNodeSvg from "../TaskNodeSvg";
import PropTypes from "prop-types";
import { taskNodeStates } from "../../../../../core/enums";
import { useTheme } from "@mui/material";

const useStyles = makeStyles((theme) => ({
  executedStyle: {
    width: "60px",
    lineHeight: "60px",
    fontSize: "6px",
    textAlign: "center",
    backgroundColor: `${theme.hv.palette.accent.acce2}`,
    borderRadius: "10%",
    "&:hover": {
      backgroundColor: `${theme.hv.palette.shadow.shad2}`,
    },
    "& $labelWrapper": {
      marginTop: "4px",
    }
  },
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
    }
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
    width: "100%",
  },
  selectedNotExecutedNode: {
    boxShadow: `rgba(0, 0, 0, 0.16) 0px 1px 4px, rgb(65, 65, 65,0.5) 0px 0px 0px 5px`,
    "& $labelWrapper": {
      marginTop: "4px",
    },
  },
  selectedExecutedNode: {
    boxShadow: `rgba(0, 0, 0, 0.16) 0px 1px 4px, rgb(32, 100, 180,0.5) 0px 0px 0px 5px`,
    "& $labelWrapper": {
      marginTop: "4px",
    },
  }
}));

const TaskNode = (props) => {
  const { } = useTaskNode(props);

  const classes = useStyles();

  return (
    <div
      className={
        props.data.taskState === taskNodeStates.Executed ? `${classes.executedStyle} ${props.selected ? classes.selectedExecutedNode : ""}` : `${classes.notExecutedStyle} ${props.selected ? classes.selectedNotExecutedNode : ""}`
      }
      selected={props.selected}>
      <TaskNodeSvg
        className={classes.iconWrapper}
        taskState={props.data.taskState}
      />
      <Handle
        className={classes.leftHandleWrapper}
        type="target"
        position="left"
      />
      <Handle
        className={classes.rightHandleWrapper}
        type="source"
        position="right"
      />
      <HvTypography variant="highlightText" className={classes.labelWrapper}>
        {props.data.label}
      </HvTypography>
    </div>
  );
}


TaskNode.propTypes = {
  selected: PropTypes.bool,
  data:PropTypes.object

};
TaskNode.defaultProps = {
  selected: false
};

export default memo(TaskNode);
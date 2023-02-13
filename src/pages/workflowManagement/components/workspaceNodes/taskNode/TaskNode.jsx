import React, { memo, useState, useEffect } from "react";
import { Handle } from "reactflow";
import { makeStyles } from "@mui/styles";
import TaskNodeSvg from "../TaskNodeSvg";
import PropTypes from "prop-types";
import { taskNodeStates } from "../../../../../core/enums";
import { SnackBarView } from "../../../../../components";
import { CLICK_AWAY, ERROR } from "../../../../../core/constants";
import { useTranslation } from 'react-i18next';
import useTaskNode from "./useTaskNode";
import { TASK_STATUS_FAILED, TASK_STATUS_CALCULATING } from "./../../../../../core/constants";
import { CurrentStep } from "@hitachivantara/uikit-react-icons";
import Popper from '@mui/material/Popper';
import { HvTypography } from "@hitachivantara/uikit-react-core";
import { taskExecutionStatus } from "../../../../../core/enums";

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
    width: "200%",
    top: "62px",
    left: "-28px",
    textAlign: "center",
    backgroundColor: "transparent",
    paddingRight: "10px",
    resize: "none",
    border: "none",
    outline: "none",
    fontSize: "12px",
    fontWeight: "600",
    lineHeight: "16px",
    fontFamily: "unset"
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
  },
  calculatingNode: {
    backgroundColor: `${theme.hv.palette.atmosphere.atom6}`,
    boxShadow: `rgba(0, 0, 0, 0.16) 0px 1px 4px, rgb(32, 100, 180,0.5) 0px 0px 0px 5px`,
    "& $labelWrapper": {
      marginTop: "4px",
    },
    "&:hover": {
      backgroundColor: `${theme.hv.palette.atmosphere.atmo4}`,
    },
  },
  successfulNode: {
    backgroundColor: `${theme.hv.palette.accent.acce2}`
  },
  inputBorder: {
    border: `1px solid${theme.hv.palette.atmosphere.atmo5}`
  },
  borderNone: {
    border: "none"
  },
  statusIcon: {
    position: "absolute",
    right: "-15px",
    top: "-15px",
    "& .color0": {
      fill: theme.hv.palette.accent.acce3
    }
  },
  popperStyle: {
    boxShadow: "0 2px 12px rgb(65 65 65 / 12%)",
    borderRadius: 4,
    width: 250,
    backgroundColor: theme.hv.palette.atmosphere.atmo1
  },
  taskErrorTitle: {
    padding: 15,
    borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo4}`
  },
  taskErrorMsg: {
    padding: 15
  },
  nodeWrapper: {
    position: "relative"
  }
}));

const TaskNode = (props) => {
  const { statusData, statusLoading, open, anchorEl, handleClickInfoLeave, handleClickInfoEnter } = useTaskNode(props);
  const [disabled, setDisabled] = useState(true)
  const [initialText, setInitialText] = useState("")
  const [openSnack, setOpenSnack] = useState(false);
  const [border, showBorder] = useState(false)

  const { t } = useTranslation();

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  const classes = useStyles();

  useEffect(() => {
    setInitialText(props.data.label)
  }, [])

  useEffect(() => {
    if (props.data.reverseValue === true) {
      props?.data?.setTaskNodeText(initialText)
    }
  }, [initialText, props.data])

  const onBlurhandler = () => {
    showBorder(false)
    setDisabled(true)
    if (props.data.findDuplicate) {
      props.data.findDuplicate();
    }
    if (props.data.taskNodeText === "") {
      props?.data?.setTaskNodeText(initialText)
      setOpenSnack(true)
    }
    props.data.setSaveButton(false)
  }

  const onDoubleClick = () => {
    setDisabled(false);
    showBorder(true)
  }

  const onClickEvnt = (e) => {
    e.stopPropagation()
  }
  
  return (
    <>
      <div
        className={
          props.data.taskState === taskNodeStates.Executed ? `${classes.executedStyle} ${props.selected ? classes.selectedExecutedNode : ""} ${classes.nodeWrapper}` : statusData?.task_instance_execution[0]?.execution_status === taskExecutionStatus.Calculating ? `${classes.executedStyle} ${classes.calculatingNode}` : statusData?.task_instance_execution[0]?.execution_status === taskExecutionStatus.Success ? `${classes.executedStyle} ${classes.successfulNode} ${props.selected ? classes.selectedExecutedNode : ""} ` : `${classes.notExecutedStyle} ${props.selected ? classes.selectedNotExecutedNode : ""}`
        }
        selected={props.selected}>
        {!statusLoading && statusData && statusData?.task_instance_execution?.length > 0 && statusData?.task_instance_execution[0]?.execution_status === TASK_STATUS_FAILED &&
        <CurrentStep className={classes.statusIcon} onMouseLeave={handleClickInfoLeave} onMouseOver={handleClickInfoEnter} />
        }
        <Popper
          open={open}
          anchorEl={anchorEl}
          placement="bottom-start"
          className={classes.popperStyle}
          modifiers={[
            {
              name: 'flip',
              enabled: true,
              options: {
                altBoundary: false,
                rootBoundary: 'viewport',
                padding: 8,
              },
            }]}>
          <HvTypography variant="selectedNavText" className={classes.taskErrorTitle}>{t("TaskErrorTitle")}</HvTypography>
          <HvTypography variant="normalText" className={classes.taskErrorMsg}>{t("TaskErrorMessage")}</HvTypography>
        </Popper>
        <TaskNodeSvg
          className={classes.iconWrapper}
          taskState={props.data.taskState ? props.data.taskState : statusData?.task_instance_execution[0]?.execution_status}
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
        <textarea
          defaultValue={props.data.taskNodeText}
          className={`${classes.labelWrapper} ${border ? classes.inputBorder : classes.borderNone}`}
          value={props.data.label}
          placeholder={t("EnterLabel")}
          onClick={(e) => onClickEvnt(e)}
          onChange={(e) =>
            props?.data?.setTaskNodeText(e.target.value)
          }
          readOnly={disabled}
          onDoubleClick={() => onDoubleClick()}
          onBlur={() => onBlurhandler()}
          rows={props.data.label.length <= 15 ? 1 : props.data.label.length < 30 ? 2 : 3}
          spellCheck="false"
        />
      </div>
      <SnackBarView
        openSnack={openSnack}
        handleSnackClose={handleSnackClose}
        snackMessage={t("NodeEmpty")}
        variant={ERROR}
      />
    </>
  );
}


TaskNode.propTypes = {
  selected: PropTypes.bool,
  data: PropTypes.object,
};
TaskNode.defaultProps = {
  selected: false
};

export default memo(TaskNode);
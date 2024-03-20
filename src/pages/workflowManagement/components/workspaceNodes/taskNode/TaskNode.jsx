import React from "react";
import { Handle } from "reactflow";
import { makeStyles } from "@mui/styles";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { CurrentStep } from "@hitachivantara/uikit-react-icons";
import Popper from "@mui/material/Popper";
import { HvTypography,HvTag,HvTagsInput } from "@hitachivantara/uikit-react-core";
import styled, { keyframes } from "styled-components";
import { useTheme } from "@mui/styles";

import TaskNodeSvg from "../TaskNodeSvg";
import { taskExecutionStatus } from "@core/enums";
import { ROWS } from "@core/constants";
import useTaskNode from "./useTaskNode";
import {
  TASK_STATUS_FAILED,
  MMT_TASKID,
  ANY_STATION
} from "@core/constants";
import { arresterTaskIdExists } from "@core/utilities/arresterTableUtilities";



const TaskNode = (props) => {


  const useStyles = makeStyles((theme) => ({
    executedStyle: {
      width: "60px",
      position:"absolute",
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
      },
    },
    notExecutedStyle: {
      width: "60px",
      position:"absolute",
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
    uninitializedStyle: {
      position:"absolute",
      width: "60px",
      lineHeight: "60px",
      fontSize: "6px",
      textAlign: "center",
      borderRadius: "10%",
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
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
    selectedExecutedNode: {
      boxShadow: `rgba(0, 0, 0, 0.16) 0px 1px 4px, rgb(32, 100, 180,0.5) 0px 0px 0px 5px`,
      "& $labelWrapper": {
        marginTop: "4px",
      },
    },
    selectedExecutedMinMaxNode: {
      boxShadow: `rgba(0, 0, 0, 0.16) 0px 1px 4px, rgb(65, 65, 65,0.5) 0px 0px 0px 5px`,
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
      backgroundColor: `${theme.hv.palette.accent.acce2}`,
    },
    inputBorder: {
      border: `1px solid${theme.hv.palette.atmosphere.atmo5}`,
    },
    borderNone: {
      border: "none",
    },
    statusIcon: {
      position: "absolute",
      right: "-15px",
      top: "-15px",
      "& .color0": {
        fill: theme.hv.palette.accent.acce3,
      },
    },
    popperStyle: {
      boxShadow: "0 2px 12px rgb(65 65 65 / 12%)",
      borderRadius: 4,
      width: 250,
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
    },
    taskErrorTitle: {
      padding: 15,
      borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    taskErrorMsg: {
      padding: 15,
    },
    nodeWrapper: {
      position: "relative",
    },
  
    tagStyle:{
      position:"relative",
      top:"31px",
      left:"2px",
      borderRadius:"2px",
      minWidth:"16px",
      height:"16px",
      textAlign:"center",
      fontSize:"10px",
        color:`${props.data.current_status === taskExecutionStatus.Success?theme.hv.palette.atmosphere.atom1:theme.hv.palette.accent.acce1}`,
        backgroundColor:`${props.data.current_status === taskExecutionStatus.Success?"#4C82C2":"#4141411A"}`
    },

    tagStyleForMMT:{
      position:"relative",
      bottom:"29px",
      width:"15px",
      left:"2px",
      borderRadius:"2px",
      minWidth:"16px",
      height:"16px",
      textAlign:"center",
      fontSize:"10px",
        color:`${props.data.current_status === taskExecutionStatus.Success?theme.hv.palette.atmosphere.atom1:theme.hv.palette.accent.acce1}`,
        backgroundColor:`${props.data.current_status === taskExecutionStatus.Success?"#4C82C2":"#4141411A"}`
    }
  }));



  const {
    statusData,
    statusLoading,
    open,
    anchorEl,
    handleClickInfoLeave,
    handleClickInfoEnter,
    disabled,
    border,
    onDoubleClick,
    onClickEvnt,
    onBlurhandler,
    setText,
    text,
    handleKeyDown,
    setCheckRightClick,
    checkRightClick,
    showBorder,
    textareaRef,
    selectedStudyId,
    getTextWidth,
    adjustTextAccordingToCanvas
  } = useTaskNode(props);

  const { t } = useTranslation();
  const theme = useTheme();

  const SpinnerAnimation = keyframes`
  to {
      transform: rotate(360deg);
  }
`;

  const Spinner = styled.div`
    position: absolute;
    width: 45px;
    height: 45px;
    border-radius: 50%;
    left: 8px;
    top: 8px;
    border: 2px solid ${theme.hv.palette.atmosphere.atmo3};
    animation: ${SpinnerAnimation} 0.8s linear infinite;
    &::after {
      content: "";
      box-sizing: box-border;
      position: absolute;
      left: 0;
      top: 0;
      background: ${theme.hv.palette.accent.acce1};
      width: 10px;
      height: 10px;
      transform: translate(-50%, 50%);
      border-radius: 50%;
    }
  `;

  const classes = useStyles();
  let className = "";
  switch (true) {
    case props.data.current_status === taskExecutionStatus.Success || 
      props.data.current_status === taskExecutionStatus.Failed :
      className = `${classes.executedStyle} ${classes.successfulNode} ${
        props.selected ? classes.selectedExecutedNode : ""
      }`;
      break;
    case props?.data?.taskId === MMT_TASKID &&
      statusData?.task_instance_execution[0]?.execution_status ===
        taskExecutionStatus.New:
      className = `${classes.notExecutedStyle} ${
        props.selected ? classes.selectedNotExecutedNode : ""
      }`;
      break;
    case (props?.data?.taskId === MMT_TASKID ||
      arresterTaskIdExists(props?.data?.study_resource_group_id)) &&
      (statusData?.task_instance_execution[0]?.execution_status ===
        taskExecutionStatus.Uninitialized ||
        props?.data?.current_status === taskExecutionStatus.Uninitialized):
      className = `${classes.uninitializedStyle}  ${
        props.selected ? classes.selectedExecutedMinMaxNode : ""
      } ${classes.nodeWrapper}`;
      break;
    case (props?.data?.taskId === MMT_TASKID ||
      arresterTaskIdExists(props?.data?.study_resource_group_id)) &&
      statusData?.task_instance_execution[0]?.execution_status === undefined &&
      props?.data?.current_status === undefined:
      className = `${classes.uninitializedStyle} ${
        props.selected ? classes.selectedExecutedMinMaxNode : ""
      } ${classes.nodeWrapper}`;
      break;
    case statusData?.task_instance_execution[0]?.execution_status ===
      taskExecutionStatus.Draft &&
      arresterTaskIdExists(props?.data?.study_resource_group_id):
      className = `${classes.notExecutedStyle} ${
        props.selected ? classes.selectedNotExecutedNode : ""
      }`;
      break;
    case statusData?.task_instance_execution[0]?.execution_status ===
      taskExecutionStatus.Calculating:
      className = `${classes.executedStyle} ${classes.calculatingNode}`;
      break;
    case statusData?.task_instance_execution[0]?.execution_status ===
      taskExecutionStatus.Success ||
      statusData?.task_instance_execution[0]?.execution_status ===
        taskExecutionStatus.Failed:
      className = `${classes.executedStyle} ${classes.successfulNode} ${
        props.selected ? classes.selectedExecutedNode : ""
      } `;
      break;
    default:
      className = `${classes.notExecutedStyle} ${
        props.selected ? classes.selectedNotExecutedNode : ""
      }`;
  }

  return (
    <>
      <div
        className={className}
        selected={props.selected}
        onContextMenu={(e) => e.preventDefault()}
      >
        {!statusLoading &&
          statusData &&
          statusData?.task_instance_execution?.length > 0 &&
          statusData?.task_instance_execution[0]?.execution_status ===
            TASK_STATUS_FAILED &&
          props.data.current_status === TASK_STATUS_FAILED && (
            <CurrentStep
              className={classes.statusIcon}
              onMouseLeave={handleClickInfoLeave}
              onMouseOver={handleClickInfoEnter}
            />
          )}
        <Popper
          open={open}
          anchorEl={anchorEl}
          placement="bottom-start"
          className={classes.popperStyle}
          modifiers={[
            {
              name: "flip",
              enabled: true,
              options: {
                altBoundary: false,
                rootBoundary: "viewport",
                padding: 8,
              },
            },
          ]}
        >
          <HvTypography
            variant="selectedNavText"
            className={classes.taskErrorTitle}
          >
            {t("TaskErrorTitle")}
          </HvTypography>
          <HvTypography variant="normalText" className={classes.taskErrorMsg}>
            {t("TaskErrorMessage")}
          </HvTypography>
        </Popper>
        {statusData?.task_instance_execution[0]?.execution_status ===
          taskExecutionStatus.Calculating && <Spinner />}
        <TaskNodeSvg
          className={classes.iconWrapper}
          taskState={(statusData?.task_instance_execution[0]?.execution_status)? statusData?.task_instance_execution[0]?.execution_status : props.data.current_status }
          size={
            statusData?.task_instance_execution[0]?.execution_status ===
            taskExecutionStatus.Calculating
              ? 20
              : 30
          }
          taskId ={props?.data?.taskId}
          selectedStudyId ={selectedStudyId}
        />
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
          className={`${classes.labelWrapper} ${
            border ? classes.inputBorder : classes.borderNone
          }`}
          value={text}
          onContextMenu={(event) => {
            if (event.button === 2) {
              setCheckRightClick(true);
            } else {
              setCheckRightClick(false);
            }
          }}
          placeholder={t("EnterLabel")}
          onClick={(e) => onClickEvnt(e)}
          onChange={(e) => {
            setText(e.target.value.replace(/['"]/g, ""));
            adjustTextAccordingToCanvas()
          }}
          readOnly={disabled}
          onDoubleClick={() => onDoubleClick()}
          onKeyDown={(e) => handleKeyDown(e)}
          maxLength="49"
          onBlur={(e) => {
            if (!checkRightClick) {
              onBlurhandler(e);
            } else return showBorder(false);
          }}
          rows={
            props?.data?.label?.length <= 16
              ? ROWS.ONE_ROW
              : props?.data?.label?.length <= 26
              ? ROWS.TWO_ROW
              : props?.data?.label?.length <= 32
              ? ROWS.THREE_ROW
              : ROWS.FOUR_ROW
          }
          spellCheck="false"
          ref={textareaRef}
        />
      </div>
      {console.log( props?.data?.taskId," props?.data?.taskId")}
      {props?.data?.station !== ANY_STATION ?
        <div className={
          props?.data?.taskId === MMT_TASKID &&
            statusData?.task_instance_execution[0]?.execution_status ===
            taskExecutionStatus.New || props?.data?.taskId === 2 ||  props?.data?.taskId === 48
            ?
            classes.tagStyle
            :
            (props?.data?.taskId === MMT_TASKID ||
              arresterTaskIdExists(props?.data?.study_resource_group_id)) &&
              statusData?.task_instance_execution[0]?.execution_status === undefined &&
              props?.data?.current_status === undefined || (props?.data?.taskId === MMT_TASKID ||
                arresterTaskIdExists(props?.data?.study_resource_group_id)) &&
              (statusData?.task_instance_execution[0]?.execution_status ===
                taskExecutionStatus.Uninitialized ||
                props?.data?.current_status === taskExecutionStatus.Uninitialized)
              ?
              classes.tagStyleForMMT
              :
              ""
        }>
          <p>{props?.data?.station && props?.data?.station !== ANY_STATION ? props.data.station : "--"}</p>
        </div>
        : ""
      }
    </>
  );
};

TaskNode.propTypes = {
  selected: PropTypes.bool,
  data: PropTypes.object,
};
TaskNode.defaultProps = {
  selected: false,
};

export default React.memo(TaskNode);

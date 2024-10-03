import React from "react";
import { Handle } from "reactflow";
import { makeStyles } from "@mui/styles";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { CurrentStep } from "@hitachivantara/uikit-react-icons";
import Popper from "@mui/material/Popper";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import styled, { keyframes } from "styled-components";
import { useTheme } from "@mui/styles";

import TaskNodeSvg from "../TaskNodeSvg";
import { taskExecutionStatus } from "@core/enums";
import { ROWS } from "@core/constants";
import useTaskNode from "./useTaskNode";
import {
  TASK_STATUS_FAILED,
  MMT_TASKID,
  NO_TAG,
  ARCHIVED,
  TASK_STATUS_DUPLICATE,
  TASK_STATUS_METADETA
} from "@core/constants";
import { arresterTaskIdExists } from "@core/utilities/arresterTableUtilities";
import adjustCanvasViewport from "@core/utilities/canvasViewPortAdjust";
import { useSelector } from "react-redux";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { HvTextAreaWrapper } from "@core/controls/Wrappers";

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
    top: 5px;
    border: 2px solid ${props => props.theme.hv.palette.atmosphere.atmo3};
    animation: ${SpinnerAnimation} 0.8s linear infinite;
    &::after {
      content: "";
      box-sizing: box-border;
      position: absolute;
      left: 0;
      top: 0;
      background: ${props => props.theme.hv.palette.accent.acce1};
      width: 10px;
      height: 10px;
      transform: translate(-50%, 50%);
      border-radius: 50%;
    }
  `;

const TaskNode = (props) => {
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
    taskInstanceId,
    findDuplicateORStationTaggingError
  } = useTaskNode(props);
  
  const Success = statusData?.task_instance_execution[0]?.execution_status  === taskExecutionStatus.Success;
  const Fail = statusData?.task_instance_execution[0]?.execution_status === taskExecutionStatus.Failed;
  const isProjectArchived = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === ARCHIVED);
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);


  const useStyles = makeStyles((theme) => ({
    executedStyle: {
      position:"relative",
      width: "60px",
      height:"60px",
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
      position:"relative",
      width: "60px",
      height:"60px",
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
      position:"relative",
      width: "60px",
      height:"60px",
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
      width: "29px",
      position:"relative",
      top:"16px"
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
      "& .HvBaseInput-root ": {
        "& .HvBaseInput-inputRootMultiline": {
          "& .HvBaseInput-input": {
            padding: "0px",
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
        },
        "& .HvBaseInput-inputRootFocused:hover": {
          backgroundColor: "transparent",
        },
        "& .HvBaseInput-inputRootFocused": {
          outlineColor: "transparent",
          boxShadow: "none"
        }
      }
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
      maxWidth: 250,
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
    },
    taskErrorTitle: {
      padding: 15,
      borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    taskErrorMsg: {
      padding: 15,
    },
    taskNodeDuplicateErrorMsg: {
      maxWidth: "170px",
      height: "22px",
      padding: "4px",
      gap: "4px",
      backgroundColor: theme.hv.palette.semantic.sema9,
      top: '343px',
      left : '1021px',
      color: "#000000",
      fontFamily: "Open Sans",
      fontWeight: 400,
      size: 10,
      lineHeight: '14px',
      letterSpacing: "0.36px",
    },
    nodeWrapper: {
      position: "relative",
    },

    commonTagStyle:{
      top:"42px",
      position:"absolute",
      borderRadius:"2px",
      minWidth:"16px",
      height:"16px",
      textAlign:"center",
      fontSize:"10px",
      left:"2px",
      color: `${
        Success || Fail
          ? theme.hv.palette.atmosphere.atom1
          : theme.hv.palette.accent.acce1
      }`,
      backgroundColor: `${
        Success || Fail
          ? "rgba(252,252,252,0.2)"
          : "rgba(62,62,62,0.1)"
      }`,
      alignContent:'center'
    },
  
    normalTag:{
      top:"40px",
    },
    hiddenTag: {
      visibility:"hidden"
    },
    invalidNode:{
      border: `2px solid ${theme.hv.palette.semantic.sema4}`,
      lineHeight: "12px"
    }
  }));
 
  const { t } = useTranslation();
  const theme = useTheme();
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice?.workSpaceSaveInfo?.reactFlowInstance
  );

  const classes = useStyles();
  let reactFlowInstance = workSpaceSliceInfo;
  let className = "";
  
  switch (true) {
    case MMT_TASKID?.includes(props?.data?.taskId) &&
      statusData?.task_instance_execution[0]?.execution_status ===
        taskExecutionStatus.New:
      className = `${classes.notExecutedStyle} ${
        props?.data?.id === taskInstanceId ? classes.selectedNotExecutedNode : ""
      }`;
      break;
    case MMT_TASKID?.includes(props?.data?.taskId) &&
      (statusData?.task_instance_execution[0]?.execution_status ===
        taskExecutionStatus.Uninitialized ||
        props?.data?.current_status === taskExecutionStatus.Uninitialized):
      className = `${classes.uninitializedStyle}  ${
        props?.data?.id === taskInstanceId ? classes.selectedExecutedMinMaxNode : ""
      } ${classes.nodeWrapper}`;
      break;
    case MMT_TASKID?.includes(props?.data?.taskId) &&
      statusData?.task_instance_execution[0]?.execution_status === undefined &&
      props?.data?.current_status === undefined:
      className = `${classes.uninitializedStyle} ${
        props?.data?.id === taskInstanceId ? classes.selectedExecutedMinMaxNode : ""
      } ${classes.nodeWrapper}`;
      break;
    case statusData?.task_instance_execution[0]?.execution_status ===
      taskExecutionStatus.Draft &&
      arresterTaskIdExists(props?.data?.study_resource_group_id):
      className = `${classes.notExecutedStyle} ${
        props?.data?.id === taskInstanceId ? classes.selectedNotExecutedNode : ""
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
        props?.data?.id === taskInstanceId ? classes.selectedExecutedNode : ""
      } `;
      break;
    default:
      className = `${classes.notExecutedStyle} ${
        props?.data?.id === taskInstanceId ? classes.selectedNotExecutedNode : ""
      }`;
  }
  
  const invalidMetadata = statusData?.task_instance_execution[0]?.invalid?.length > 0 && 
  findDuplicateORStationTaggingError(statusData?.task_instance_execution[0]?.invalid, TASK_STATUS_METADETA);

  const invalidDuplicateData =  (statusData?.task_instance_execution[0]?.invalid?.length > 0 && findDuplicateORStationTaggingError(statusData?.task_instance_execution[0]?.invalid, TASK_STATUS_DUPLICATE));

  return (
    
      <div
        className={className}
        onContextMenu={(e) => e.preventDefault()}
      >
      <div className={`${classes.commonTagStyle} ${(props?.data?.station===undefined || props?.data?.station === NO_TAG) ? classes.hiddenTag : "" } ${ invalidMetadata ? classes.invalidNode : "" }`}>
        {props?.data?.station && props?.data?.station}
      </div>
        {!statusLoading &&
          statusData &&
          statusData?.task_instance_execution?.length > 0 &&
          (statusData?.task_instance_execution[0]?.execution_status ===
            TASK_STATUS_FAILED || invalidDuplicateData
          ) && (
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
        {
          statusData?.task_instance_execution[0]?.execution_status ===
          TASK_STATUS_FAILED &&
          <>
            <HvTypography
              variant="selectedNavText"
              className={classes.taskErrorTitle}
            >
              {t("TaskErrorTitle")}
            </HvTypography>
            <HvTypography variant="normalText" className={classes.taskErrorMsg}>
              {t("TaskErrorMessage")}
            </HvTypography>
          </>
        }
        {
            invalidDuplicateData &&
            <HvTypography variant="normalText" className={classes.taskNodeDuplicateErrorMsg}>
              {t("DuplicateNodeErrorMsg")}
            </HvTypography>
        }
        </Popper>
        {statusData?.task_instance_execution[0]?.execution_status ===
          taskExecutionStatus.Calculating && <Spinner theme={theme}/>}
        <TaskNodeSvg
          className={classes.iconWrapper}
          taskState={statusData?.task_instance_execution[0]?.execution_status}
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
          type="target"
          position="left"
          onClick={(e) => e.stopPropagation()}
        />
        <Handle
          type="source"
          position="right"
          onClick={(e) => e.stopPropagation()}
        />
        <HvTextAreaWrapper {...AccessData.editInputPopup}
          accessType={AccessType.readOnly}
          className={`${classes.labelWrapper} ${border ? classes.inputBorder : classes.borderNone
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
            adjustCanvasViewport(textareaRef, reactFlowInstance)
          }}
          readOnly={disabled}
          onDoubleClick={() => isProjectArchived || isPublished || isViewerRole || workspaceOutdated === ARCHIVED ? null : onDoubleClick()}
          onKeyDown={(e) => handleKeyDown(e)}
          maxLength="49"
          onBlur={(e) => {
            if (!checkRightClick && !disabled) {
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
  );
};

TaskNode.propTypes = {
  data: PropTypes.object,
};

export default React.memo(TaskNode);

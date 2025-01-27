import React, { useMemo } from "react";
import { Handle } from "reactflow";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { theme } from "@hitachivantara/uikit-react-core";
import styled, { keyframes } from "styled-components";
import { ICONS } from "@assets/icons/icons";
import TaskNodeSvg from "../TaskNodeSvg";
import { taskExecutionStatus } from "@core/enums";
import { ROWS } from "@core/constants";
import useTaskNode from "./useTaskNode";
import {
  NO_TAG,
  TASK_STATUS_DUPLICATE,
  TASK_STATUS_METADETA
} from "@core/constants";
import adjustCanvasViewport from "@core/utilities/canvasViewPortAdjust";
import { useSelector } from "react-redux";
import { AccessData } from "@core/controlAccessIds";
import { css } from "@emotion/css";
import BadgeMessageItem from "../BadgeMessageItem";
import NodeBadge from "../NodeBadge";
import useCanvasLocked from "@customHooks/useCanvasLocked";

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
    border: 2px solid ${props => props.theme.colors.atmo3};
    animation: ${SpinnerAnimation} 0.8s linear infinite;
    &::after {
      content: "";
      box-sizing: box-border;
      position: absolute;
      left: 0;
      top: 0;
      background: ${props => props.theme.colors.secondary};
      width: 10px;
      height: 10px;
      transform: translate(-50%, 50%);
      border-radius: 50%;
    }
  `;

const TaskNode = (props) => {
  const {
    statusData,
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
    findDuplicateORStationTaggingError,
    getControlPermission,
  } = useTaskNode(props);

  //const nodeExecutionStatus =   useSelector((state) => state.workspaceStore.nodeStatusObject[props.id])
  // const success = nodeExecutionStatus === taskExecutionStatus.Success;
  // const fail = nodeExecutionStatus === taskExecutionStatus.Failed;
  // const queued = nodeExecutionStatus === taskExecutionStatus.Queued;
  // const nodeStatus = nodeExecutionStatus ?? props?.data?.default_status;
  const success = "Success";
  const fail = "Failed";
  const queued = "Queued";
  const nodeStatus = "New";
  const { isCanvasLocked } = useCanvasLocked();
//   const nodeData = statusData?.task_instance_execution[0]?.task_instance;
// console.log(nodeData);
//   const isDeleted = useMemo(() => {
//     return nodeData?.deleted_sources?.some((node) => node.source_node_id !== null);
//   }, [statusData]);
  const styles = {
    executedStyle: css({
      position:"relative",
      width: "60px",
      height:"60px",
      textAlign: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: "10%",
      "&:hover": {
        backgroundColor: theme.colors.primary_80,
      },
      "& $labelWrapper": {
        marginTop: "4px",
      },
    }),
    notExecutedStyle: css({
      position:"relative",
      width: "60px",
      height:"60px",
      textAlign: "center",
      backgroundColor: theme.colors.atmo1,
      borderRadius: "10%",
      "&:hover": {
        backgroundColor: theme.colors.atmo4,
      },
      "& $labelWrapper": {
        marginTop: "4px",
      },
    }),
    uninitializedStyle: css({
      position:"relative",
      width: "60px",
      height:"60px",
      fontSize: "6px",
      textAlign: "center",
      borderRadius: "10%",
      border: `1px solid ${theme.colors.atmo4}`,
      "&:hover": {
        backgroundColor: theme.colors.atmo4,
      },
      "& $labelWrapper": {
        marginTop: "4px",
      },
    }),
    iconWrapper: css({
      width: "29px",
      position:"relative",
      top:"16px",
      left: "16px" // added during upgrade
    }),
    rightHandleWrapper: css({
      width: "10px",
      height: "10px",
      right: "-7px",
    }),
    leftHandleWrapper: css({
      width: "7px",
      height: "14px",
      borderRadius: "inherit",
    }),
    labelWrapper: css({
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
    }),
    selectedNotExecutedNode: css({
      boxShadow: `rgba(0, 0, 0, 0.16) 0px 1px 4px, rgb(65, 65, 65,0.5) 0px 0px 0px 5px`,
      "& $labelWrapper": {
        marginTop: "4px",
      },
    }),
    selectedExecutedNode: css({
      boxShadow: `rgba(0, 0, 0, 0.16) 0px 1px 4px, rgb(32, 100, 180,0.5) 0px 0px 0px 5px`,
      "& $labelWrapper": {
        marginTop: "4px",
      },
    }),
    selectedExecutedMinMaxNode: css({
      boxShadow: `rgba(0, 0, 0, 0.16) 0px 1px 4px, rgb(65, 65, 65,0.5) 0px 0px 0px 5px`,
      "& $labelWrapper": {
        marginTop: "4px",
      },
    }),
    calculatingNode: css({
      backgroundColor: theme.colors.atmo1,
      boxShadow: `rgba(0, 0, 0, 0.16) 0px 1px 4px, rgb(32, 100, 180,0.5) 0px 0px 0px 5px`,
      "& $labelWrapper": {
        marginTop: "4px",
      },
      "&:hover": {
        backgroundColor: theme.colors.atmo4,
      },
    }),
    successfulNode: css({
      backgroundColor: theme.colors.primary,
    }),
    inputBorder: css({
      border: `1px solid${theme.colors.secondary_60}`,
    }),
    borderNone: css({
      border: "none",
    }),
    statusIcon: css({
      position: "absolute",
      right: "-15px",
      top: "-15px",
      "& .color0": {
        fill: theme.colors.brand,
      },
    }),
    popperStyle: css({
      boxShadow: "0 2px 12px rgb(65 65 65 / 12%)",
      borderRadius: 4,
      maxWidth: 250,
      backgroundColor: theme.colors.atmo1,
    }),
    taskErrorTitle: css({
      padding: 15,
      borderBottom: `2px solid ${theme.colors.atmo4}`,
    }),
    taskErrorMsg: css({
      padding: 15,
    }),
    taskNodeDuplicateErrorMsg: css({
      maxWidth: "170px",
      height: "22px",
      padding: "4px",
      gap: "4px",
      backgroundColor: theme.colors.negative_20,
      top: '343px',
      left : '1021px',
      color: "#000000",
      fontFamily: "Open Sans",
      fontWeight: 400,
      size: 10,
      lineHeight: '14px',
      letterSpacing: "0.36px",
    }),
    nodeWrapper: css({
      position: "relative",
    }),

    commonTagStyle:css({
      top:"42px",
      position:"absolute",
      borderRadius:"2px",
      minWidth:"16px",
      height:"16px",
      textAlign:"center",
      fontSize:"10px",
      left:"2px",
      color: `${
        success || fail
          ? theme.colors.atmo1
          : theme.colors.secondary
      }`,
      backgroundColor: `${
        success || fail
          ? "rgba(252,252,252,0.2)"
          : "rgba(62,62,62,0.1)"
      }`,
      alignContent:'center'
    }),
    TimeIconStyle:css({
      top:"42px",
      position:"absolute",
      right:"0px"
    }),
    normalTag:css({
      top:"40px",
    }),
    hiddenTag: css({
      visibility:"hidden"
    }),
    invalidNode:css({
      border: `2px solid ${theme.colors.negative}`,
      lineHeight: "12px"
    })
  };

  const { t } = useTranslation();
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice?.workSpaceSaveInfo?.reactFlowInstance
  );
  const classes = styles;
  let reactFlowInstance = workSpaceSliceInfo;
  let className = "";

  switch (true) {
    case nodeStatus === taskExecutionStatus.Uninitialized:
      className = `${classes.uninitializedStyle} ${props?.data?.id === taskInstanceId ? classes.selectedExecutedMinMaxNode : ""
        } ${classes.nodeWrapper}`;
      break;
    case nodeStatus === taskExecutionStatus.Draft:
      className = `${classes.notExecutedStyle} ${props?.data?.id === taskInstanceId ? classes.selectedNotExecutedNode : ""
        }`;
      break;
    case nodeStatus === taskExecutionStatus.Calculating:
      className = `${classes.executedStyle} ${classes.calculatingNode}`;
      break;
    case nodeStatus === taskExecutionStatus.Success ||
      nodeStatus === taskExecutionStatus.Failed:
      className = `${classes.executedStyle} ${classes.successfulNode} ${props?.data?.id === taskInstanceId ? classes.selectedExecutedNode : ""
        } `;
      break;
    default:
      className = `${classes.notExecutedStyle} ${props?.data?.id === taskInstanceId ? classes.selectedNotExecutedNode : ""
        }`;
  }

  const invalidMetadata = statusData?.task_instance_execution?.[0]?.invalid?.length > 0 &&
  findDuplicateORStationTaggingError(statusData?.task_instance_execution?.[0]?.invalid, TASK_STATUS_METADETA);

  const invalidDuplicateData =  (statusData?.task_instance_execution?.[0]?.invalid?.length > 0 && findDuplicateORStationTaggingError(statusData?.task_instance_execution?.[0]?.invalid, TASK_STATUS_DUPLICATE));

  const badgeDisplay = () => {
    const overallData = [];
    let badgeColor = "";
    // if (nodeData?.is_recalculation_needed && !queued) {
    //   badgeColor = theme.colors.warning_120;
    //   overallData.unshift({
    //     headingColor: theme.colors.warning_120,
    //     heading: t("Global.NewDataAvailable"),
    //     text: t("TaskNode.NewDataAvailableForNode"),
    //   });
    // }
    if (invalidDuplicateData) {
      badgeColor = theme.colors.brand;
      overallData.unshift({
        headingColor: "",
        heading: "",
        text: t("TaskNode.DuplicateNodeErrorMsg"),
        backgroundColor: theme.colors.negative_20,
      });
    }

    // this will display the red dot on top of node if we node status is failed
    if (nodeStatus === taskExecutionStatus.Failed) {
      badgeColor = theme.colors.brand;
      overallData.unshift({
        headingColor: theme.colors.brand,
        heading: t("TaskNode.TaskErrorTitle"),
        text: t("TaskNode.TaskErrorMessage"),
      });
    }
    //It is generic so it will be display for all node if node came under this scenerio.
    if (nodeStatus === taskExecutionStatus.Success && isDeleted) {
      badgeColor = theme.colors.brand;
      overallData.unshift({
        headingColor: theme.colors.brand,
        heading: t("ControlPanel.SourceNotFound"),
        text: t("ControlPanel.SourceNotFoundText"),
      });
    };

    return (
      <>
        {overallData?.length ? (
          <NodeBadge badgeColor={badgeColor}>
            {overallData.map((data) => (
              <BadgeMessageItem
                key={data?.text}
                headingColor={data?.headingColor}
                heading={data?.heading}
                text={data?.text}
                backgroundClr={data?.backgroundColor ?? ""}
              />
            ))}
          </NodeBadge>
        ) : null}
      </>
    );
  };

  return (

      <div
        className={className}
        onContextMenu={(e) => e.preventDefault()}
      >
      <div className={`${classes.commonTagStyle} ${(props?.data?.station===undefined || props?.data?.station === NO_TAG) ? classes.hiddenTag : "" } ${ invalidMetadata ? classes.invalidNode : "" }`}>
        {props?.data?.station && props?.data?.station}
      </div>
      {nodeStatus === taskExecutionStatus.Queued &&
        <div >
          <img className={classes.TimeIconStyle} alt="time-icon" src={ICONS.TIMEICON} />
        </div>
      }
        {nodeStatus && (
            badgeDisplay()
          )}
        {nodeStatus ===
          taskExecutionStatus.Calculating && <Spinner theme={theme}/>}
        <TaskNodeSvg
          className={classes.iconWrapper}
          taskState={nodeStatus}
          size={
            nodeStatus ===
            taskExecutionStatus.Calculating
              ? 20
              : 30
          }
          nodeIcon={props?.data?.node_icons}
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
        <textarea
          className={`${classes.labelWrapper} ${border ? classes.inputBorder : classes.borderNone}`}
          value={text}
          onContextMenu={(event) => {
            if (event.button === 2) {
              setCheckRightClick(true);
            } else {
              setCheckRightClick(false);
            }
          }}
          placeholder={t("Placeholders.EnterLabel")}
          onClick={(e) => onClickEvnt(e)}
          onChange={(e) => {
            setText(e.target.value.replace(/['"]/g, ""));
            adjustCanvasViewport(textareaRef, reactFlowInstance)
          }}
          readOnly={disabled}
          onDoubleClick={() => !getControlPermission(AccessData.editInputPopup.accessId) || isCanvasLocked ? null : onDoubleClick()}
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

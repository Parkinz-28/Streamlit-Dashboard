import React, { memo } from "react";
import { Handle } from "reactflow";
import { makeStyles } from "@mui/styles";
import TaskNodeSvg from "../TaskNodeSvg";
import PropTypes from "prop-types";
import { taskNodeStates } from "../../../../../core/enums";
import { SnackBarView } from "../../../../../components";
import { ERROR, ROWS } from "../../../../../core/constants";
import { useTranslation } from 'react-i18next';
import useTaskNode from "./useTaskNode";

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
    fontFamily: "unset",
    overflow: "hidden"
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

  inputBorder: {
    border: `1px solid${theme.hv.palette.atmosphere.atmo5}`
  },

  borderNone: {
    border: "none"
  }

}));

const TaskNode = (props) => {

  const {
    disabled,
    openSnack,
    border,
    onDoubleClick,
    onClickEvnt,
    onBlurhandler,
    handleSnackClose
  } = useTaskNode(props)


  const { t } = useTranslation();

  const classes = useStyles();

  return (
    <>
      <div
        className={
          props.data.taskState === taskNodeStates.Executed ? `${classes.executedStyle} ${props.selected ? classes.selectedExecutedNode : ""}` : `${classes.notExecutedStyle} ${props.selected ? classes.selectedNotExecutedNode : ""}`
        }
        selected={props.selected}
        onContextMenu={(e) => e.preventDefault()}>

        <TaskNodeSvg
          className={classes.iconWrapper}
          taskState={props.data.taskState}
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
          className={`${classes.labelWrapper} ${border ? classes.inputBorder : classes.borderNone}`}
          value={props.data.label}
          placeholder={t("EnterLabel")}
          onClick={(e) => onClickEvnt(e)}
          onChange={(e) => { props?.data?.setTaskNodeText(e.target.value); props.data.setSaveButton(false) }
          }
          readOnly={disabled}
          onDoubleClick={() => onDoubleClick()}
          onBlur={() => onBlurhandler()}
          rows={
            props?.data?.label?.length <= 16
              ? ROWS.ONE_ROW
              : props?.data?.label?.length <= 32
                ? ROWS.TWO_ROW : ROWS.THREE_ROW
          }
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
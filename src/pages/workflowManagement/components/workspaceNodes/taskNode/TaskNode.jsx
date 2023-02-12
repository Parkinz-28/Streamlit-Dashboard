import React, { memo, useState, useEffect } from "react";
import { Handle } from "reactflow";
import { makeStyles } from "@mui/styles";
import TaskNodeSvg from "../TaskNodeSvg";
import PropTypes from "prop-types";
import { taskNodeStates } from "../../../../../core/enums";
import { SnackBarView } from "../../../../../components";
import { CLICK_AWAY, ERROR } from "../../../../../core/constants";
import { useTranslation } from 'react-i18next';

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
    if (props.data.setSaveButton) {
      props.data.setSaveButton(false)
    }
    props.data.removeAllWhiteSpace()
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
          onClick={(e) => e.stopPropagation()}
        />
        <Handle
          className={classes.rightHandleWrapper}
          type="source"
          position="right"
          onClick={(e) => e.stopPropagation()}
        />
        <textarea
          //defaultValue={props.data.taskNodeText}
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
          rows={props.data.label.length < 20 ? 1 : props.data.label.length < 29 ? 2 : 3}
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
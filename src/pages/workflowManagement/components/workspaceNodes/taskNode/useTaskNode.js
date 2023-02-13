import { useState, useEffect } from "react";
import { CLICK_AWAY } from "../../../../../core/constants";

const useTaskNode = (props) => {

  const [disabled, setDisabled] = useState(true)
  const [initialText, setInitialText] = useState("")
  const [openSnack, setOpenSnack] = useState(false);
  const [border, showBorder] = useState(false)

  useEffect(() => {
    setInitialText(props.data.label)
  }, [])

  useEffect(() => {
    if (props.data.reverseValue === true) {
      props?.data?.setTaskNodeText(initialText)
    }
  }, [initialText, props.data])

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };


  const onBlurhandler = (e) => {
    showBorder(false)
    setDisabled(true)
    props?.data?.setTaskNodeText(e.target.value.trim());
    if (props.data.findDuplicate) {
      props.data.findDuplicate();
    }
    if (props.data.taskNodeText === "") {
      props?.data?.setTaskNodeText(initialText)
      setOpenSnack(true)
    }
  }


  const onDoubleClick = () => {
    setDisabled(false);
    showBorder(true)
  }

  const onClickEvnt = (e) => {
    e.stopPropagation()
  }

  return {
    disabled,
    setDisabled,
    initialText,
    setInitialText,
    openSnack,
    setOpenSnack,
    border,
    showBorder,
    handleSnackClose,
    onBlurhandler,
    onDoubleClick,
    onClickEvnt
  };
};

export default useTaskNode;

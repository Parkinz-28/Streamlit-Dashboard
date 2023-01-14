import { useState } from "react";
import { DELETE, ENTER, ESCAPE, FONT_SIZE, SIMPLE_POPPER } from "../../../../../core/constants";

const usePlaneTextNode = (props) => {
  const [open, setOpen] = useState(false);
  const [editText, setEditText] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  const [textSize, setTextSize] = useState("");
  const [count, setCount] = useState(0);

  const onKeyDownInput = (event) => {
    if (event.key === ENTER || event.key === ESCAPE) {
      setEditText(true);
    }
  };

  const handleClick = (event, item) => {
    if (item.label == FONT_SIZE) {
      setAnchorEl(anchorEl ? null : event.currentTarget);
    }

    if (item.label == DELETE) {
      setAnchorEl(false)
      //   console.log(props.intialNode, "nodewa");
    }
  };

  const openPop = Boolean(anchorEl);
  const id = openPop ? SIMPLE_POPPER : undefined;

  return {
    anchorEl,
    setAnchorEl,
    textSize,
    setTextSize,
    openPop,
    id,
    handleClick,
    onKeyDownInput,
    editText,
    setEditText,
    setOpen,
    open,
    count,
    setCount,
  };
};

export default usePlaneTextNode;

import { useRef, useState, useEffect } from "react";
import { ENTER, ESCAPE, BIG, MID, SMALL } from "@core/constants";


const usePlaneTextNode = (props) => {

  const [editText, setEditText] = useState(false);
  const inputRef = useRef()
  const textareaRef = useRef(null);

  const onKeyDownInput = (event) => {

    if (event.key === ENTER || event.key === ESCAPE) {
      setEditText(true);
    }
  };

  const getRows = () => {
    return Math.max(1, Math.ceil(props.data.textValue.length / 40)); // Always start with at least 1 row
  };

  useEffect(() => {
    if (props.data.textValue === "") {
      setEditText(false);
    } else {
      setEditText(true);
    }
  }, []);

  useEffect(() => {
    if (textareaRef.current) {
      if (props.data.fontSize === SMALL || !props.data.fontSize) {
        textareaRef.current.style.height = `${getRows() * 13.5}px`;
        textareaRef.current.style.width = `${Math.min(props.data.textValue.length, 50) * 9}px`;
      }
      if (props.data.fontSize === MID) {
        textareaRef.current.style.height = `${getRows() * 20}px`;
        textareaRef.current.style.width = `${Math.min(props.data.textValue.length, 50) * 13}px`;
      }
      if (props.data.fontSize === BIG) {
        textareaRef.current.style.height = `${getRows() * 38}px`;
        textareaRef.current.style.width = `${Math.min(props.data.textValue.length, 50) * 22}px`;
      }
    }
  }, [props.data.textValue, props.data.fontSize]);


  return {
    onKeyDownInput,
    editText,
    setEditText,
    inputRef,
    getRows,
    textareaRef
  }

}

export default usePlaneTextNode;
import { useRef, useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { ENTER, ESCAPE, BIG, MID, SMALL } from "@core/constants";
import adjustCanvasViewport from "../../../../../core/utilities/canvasViewPortAdjust";
import useAutoSave from "@pages/workflowManagement/useAutoSave";


const usePlaneTextNode = (props) => {

  const [editText, setEditText] = useState(true);
  const inputRef = useRef()
  const textareaRef = useRef(null);
  const isCanvasLocked = useSelector((store) => store.workspaceStore.isCanvasLocked);
  const { autoSaveCanvasTextNode } = useAutoSave();

  useEffect(() => {
    if(!editText && textareaRef?.current) {
      textareaRef?.current?.focus();
      const {length} = textareaRef.current.value
      textareaRef?.current?.setSelectionRange(length,length)
    }
  },[editText])

  const onKeyDownInput = (event) => {

    if (event.key === ENTER || event.key === ESCAPE) {
      setEditText(true);
    }
  };

  const getRows = () => {
    return Math.max(1, Math.ceil(props.data.textValue.length / 40)); // Always start with at least 1 row
  };

  let reactFlowInstance = props.data.reactFlowInstance;


  const onBlurTextNode =() => {
    const textarea = textareaRef.current;
    if (textarea) {
      const selection = window.getSelection();
      selection.removeAllRanges();
      setEditText(true);
     setTimeout(()=>{
      autoSaveCanvasTextNode(props.id, props.xPos, props.yPos, textareaRef.current.value, props.data.fontSize); 
      },500)
  }
}

  useEffect(() => {
    if (textareaRef.current) {
      if (props.data.fontSize === SMALL || !props.data.fontSize) {
        textareaRef.current.style.height = `${getRows() * 13.5}px`;
        textareaRef.current.style.width = `${Math.min(props.data.textValue.length, 50) * 9}px`;
        adjustCanvasViewport(textareaRef,reactFlowInstance)
      }
      if (props.data.fontSize === MID) {
        textareaRef.current.style.height = `${getRows() * 20}px`;
        textareaRef.current.style.width = `${Math.min(props.data.textValue.length, 50) * 13}px`;
        adjustCanvasViewport(textareaRef,reactFlowInstance)
      }
      if (props.data.fontSize === BIG) {
        textareaRef.current.style.height = `${getRows() * 38}px`;
        textareaRef.current.style.width = `${Math.min(props.data.textValue.length, 50) * 22}px`;
        adjustCanvasViewport(textareaRef,reactFlowInstance)
      }
    }
  }, [props.data.textValue, props.data.fontSize]);

  const onDoubleClickText = () => {
    setEditText(false)
  }


  return {
    onKeyDownInput,
    editText,
    setEditText,
    inputRef,
    getRows,
    textareaRef,
    onBlurTextNode,
    onDoubleClickText,
    isCanvasLocked
  }

}

export default usePlaneTextNode;
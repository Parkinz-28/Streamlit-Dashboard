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


  const onBlurTextNode =() => {
    const textarea = textareaRef.current;
    if (textarea) {
      const selection = window.getSelection();
      selection.removeAllRanges();
      setEditText(true)
  }
}

  const adjustTextAccordingToCanvas = () => {
    const textArea = textareaRef.current;
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const getViewportDataOfCanvas = props.data.reactFlowInstance.getViewport()

    const position = textArea.getBoundingClientRect();

    const rightPos = position.right + window.scrollX;
    const bottomPos = position.bottom + window.scrollY;

    if (rightPos - viewportWidth > 0) {
      let widthDifference = rightPos - viewportWidth

      props.data.reactFlowInstance?.setViewport({
        x: getViewportDataOfCanvas.x - widthDifference,
        y: getViewportDataOfCanvas.y,
        zoom: getViewportDataOfCanvas.zoom,
      });
    }

    if (bottomPos - viewportHeight > 0) {
      let heightDifference = bottomPos - viewportHeight

      props.data.reactFlowInstance?.setViewport({
        x: getViewportDataOfCanvas.x,
        y: getViewportDataOfCanvas.y - heightDifference,
        zoom: getViewportDataOfCanvas.zoom,
      });
    }
  }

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
        adjustTextAccordingToCanvas()
      }
      if (props.data.fontSize === MID) {
        textareaRef.current.style.height = `${getRows() * 20}px`;
        textareaRef.current.style.width = `${Math.min(props.data.textValue.length, 50) * 13}px`;
        adjustTextAccordingToCanvas()
      }
      if (props.data.fontSize === BIG) {
        textareaRef.current.style.height = `${getRows() * 38}px`;
        textareaRef.current.style.width = `${Math.min(props.data.textValue.length, 50) * 22}px`;
        adjustTextAccordingToCanvas()
      }
    }
  }, [props.data.textValue, props.data.fontSize]);


  return {
    onKeyDownInput,
    editText,
    setEditText,
    inputRef,
    getRows,
    textareaRef,
    onBlurTextNode
  }

}

export default usePlaneTextNode;
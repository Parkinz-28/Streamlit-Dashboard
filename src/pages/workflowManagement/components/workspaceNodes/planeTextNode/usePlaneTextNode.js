import  { useRef,useState, useEffect } from "react";
import {ENTER,ESCAPE  } from "../../../../../core/constants";


const usePlaneTextNode = (props) => {
    
const [editText, setEditText] = useState(false);
const inputRef = useRef()

    const onKeyDownInput = (event) => {

        if (event.key === ENTER || event.key === ESCAPE) {
          setEditText(true);
        }
      };

      
  useEffect(() => {
    const timeout = setTimeout(() => {
      inputRef.current.focus();
    }, 100)

    if (props.data.textValue === "") {
      setEditText(false);
    } else {
      setEditText(true);
    }

    return () => {
      clearTimeout(timeout);
    };

  }, []);

    return {
        onKeyDownInput,
        editText,
        setEditText,
        inputRef
    }

}

export default usePlaneTextNode;
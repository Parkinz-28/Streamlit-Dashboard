import  { useRef,useState, useEffect } from "react";


const usePlaneTextNode = (props) => {
    
const [editText, setEditText] = useState(false);
const inputRef = useRef()

    const onKeyDownInput = (event) => {

        if (event.key === "Enter" || event.key === "Escape") {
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
import { useState, useRef } from "react";
import { GET_TASK_DETAILS } from "../../../core/services/dataService/workSpace/queries";
import { useLazyQuery } from "@apollo/client";

const useDataBinding = (props) => {
  const suggestions = [];
  props.currentWorkSpaceDetails?.workspace_jsonb?.nodes?.filter((data) => {
    if (data.type === "task") {
      suggestions.push({
        id: data.id,
        label: data.data.label,
        taskId: data.data.taskId
      });
    }
  });

  const parameter = ["udc-100kv", "udc-50p.u.", "udc---kv"];
  const [open, setOpen] = useState(false);
  const [openParam, setOpenParam] = useState(false);
  const [suggestionList, setSuggestionList] = useState([]);
  const [suggestionParamList, setSuggestionParamList] = useState([]);
  const [value, setValue] = useState("");
  const [paramValue, setParamValue] = useState("");
  const inputRef = useRef(null);
  const inputParamRef = useRef(null);
  const [getTaskDetails, { loading }] = useLazyQuery(GET_TASK_DETAILS, { fetchPolicy: 'no-cache' });

  const handleChange = (e, val) => {
    const matches = suggestions?.filter((v) => v.label.toUpperCase().startsWith(val.toUpperCase()));
    const newList = val.length >= 1 ? matches : [];
    setSuggestionList(newList);
    setOpen(newList.length > 0);
    setValue(val);
  };

  const handleParamChange = (e, val) => {
    const matches = parameter.filter((v) => v.toUpperCase().startsWith(val.toUpperCase()));
    const newList = val.length >= 1 ? matches : [];
    setSuggestionParamList(newList);
    setOpenParam(newList.length > 0);
    setParamValue(val);
  };

  const handleParamSelection = (e, val) => {
    setOpenParam(false);
    setParamValue(val.label);
    inputParamRef?.current?.focus();
  };

  const handleSelection = (e, val) => {
    setOpen(false);
    setValue(val.label);
    inputRef?.current?.focus();
    getTaskDetails({
      variables: {
        "objects": {
          "workspace_id": props.currentWorkSpaceDetails?.workspace_id,
          "task_instance_id": val.id,
          "task_id": val.taskId,
        }
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      console.log(res)
    }).catch((err) => {
      console.log(err)
    })
  };

  const handleClose = () => {
    props.setOpenDataBindingDialog(false);
  }

  return {
    handleChange, handleSelection, suggestions, open, suggestionList, setSuggestionList, value, openParam,
    setOpenParam, setValue, inputRef, setOpen, paramValue, inputParamRef, handleParamChange,
    handleParamSelection, suggestionParamList, handleClose
  };
};
export default useDataBinding;
import { useState, useRef, useEffect } from "react";
import { GET_TASK_DETAILS } from "../../../core/services/dataService/workSpace/queries";
import { useLazyQuery } from "@apollo/client";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { VALID, INVALID, TASK } from "../../../core/constants";
import { createParameters } from "../../../core/utilities/datamodelutilities";

const useDataBinding = (props) => {
  const suggestions = [];
  // console.log("props.currentWorkSpaceDetails", props.currentWorkSpaceDetails);
  props.currentWorkSpaceDetails?.workspace_jsonb?.nodes?.filter((data) => {
    if (data.type === TASK.toLowerCase()) {
      suggestions.push({
        id: data.id,
        label: data.data.label,
        taskId: data.data.taskId
      });
    }
  });

  const [parameter, setParameter] = useState([]);
  const [open, setOpen] = useState(false);
  const [openParam, setOpenParam] = useState(false);
  const [suggestionList, setSuggestionList] = useState([]);
  const [suggestionParamList, setSuggestionParamList] = useState([]);
  const [taskValue, setTaskValue] = useState("");
  const [paramValue, setParamValue] = useState("");
  const inputRef = useRef(null);
  const inputParamRef = useRef(null);
  const [getTaskDetails, { loading }] = useLazyQuery(GET_TASK_DETAILS, { fetchPolicy: 'no-cache' });
  const [output, setOutput] = useState({});
  const [targetValue, setTargetValue] = useState("");

  const schema = yup.object().shape({
    task: yup.string().required("Task is required"),
    parameter: yup.string().required("Parameter is required"),
    unit: yup.string().required("Unit is required"),
    boundValue: yup.string().required("Target Value is required")
  });

  const {
    handleSubmit,
    formState: { errors },
    control,
    reset,
    setValue,
    getValues
  } = useForm({
    resolver: yupResolver(schema)
  });

  useEffect(() => {
    console.log("inside effect", props);
    setValue("unit", props.unitValue[0]?.label);
  }, [])
  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  const parseStatusMessage = (name) => {
    return errors?.[name]?.message || "";
  };

  const handleChange = (e, val) => {
    const matches = suggestions?.filter((v) => v.label.toUpperCase().startsWith(val.toUpperCase()));
    const newList = val.length >= 1 ? matches : [];
    setSuggestionList(newList);
    setOpen(newList.length > 0);
    setTaskValue(val);
  };

  const handleParamChange = (e, val) => {
    //console.log(parameter, "parameter");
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
    // console.log("output on suggestion selection", output, "val=>", val);

    if (output.hasOwnProperty(val.label)) {
      console.log("output=>", output);
      setValue("boundValue", output[val.label].guiunit, { shouldValidate: true });
      setTargetValue(output[val.label].guiunit);
    }
  };

  const handleSelection = (e, val) => {
    setOpen(false);
    setTaskValue(val.label);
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
      let outputData = {};
      let taskName = val.label;
      createParameters(res.data.get_task_instance_data[0].out_jsonb, outputData, taskName);
      setOutput(outputData);
      const result = Object.keys(outputData);
      setParameter(result);
    }).catch((err) => {
      console.log(err)
    })
  };

  const handleClose = () => {
    props.setOpenDataBindingDialog(false);
    props.setUnitValue([]);
  };

  const onSubmit = (data) => {
    console.log("data", data);
    props.setBoundResult(data);
    if (errors.length) {
      console.log("data", data);
      debugger;
      return;
    }
  }

  return {
    handleChange, handleSelection, suggestions, open, suggestionList, setSuggestionList, taskValue, openParam,
    setOpenParam, setTaskValue, inputRef, setOpen, paramValue, inputParamRef, handleParamChange,
    handleParamSelection, suggestionParamList, handleClose, handleSubmit, parseStatusMessage, parseStatus,
    onSubmit, control, setValue, targetValue
  };
};
export default useDataBinding;
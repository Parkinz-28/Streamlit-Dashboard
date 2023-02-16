import { useState, useRef, useEffect } from "react";
import { GET_TASK_DETAILS } from "../../../core/services/dataService/workSpace/queries";
import { useLazyQuery } from "@apollo/client";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { VALID, INVALID, TASK, EMPTY_VAL } from "../../../core/constants";
import { createParameters } from "../../../core/utilities/dataModelUtilities";
import { focusNextElement } from "../../../core/utilities/focusNextElement";
import { useTranslation } from 'react-i18next';

const useDataBinding = (props) => {
  const suggestions = [];
  const { t } = useTranslation();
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
  const [targetValue, setTargetValue] = useState(t("BoundDataMsg"));
  const [sourceTargetUnit, setSourceTargetUnit] = useState(false);
  const [unitTargetValue, setUnitTargetValue] = useState(1);
  const [operator, setOperator] = useState('*');
  const [path, setPath] = useState("");

  const initialValue = [
    { id: "id-1", label: "*", selected: true },
    { id: "id-2", label: "/" },
    { id: "id-3", label: "+" },
    { id: "id-4", label: "-" },
  ];
  const [operatorDropdownValue, setOperatorDropdownValue] = useState(initialValue);

  props.nodes?.filter((data) => {
    if (data.type === TASK.toLowerCase() && !data.selected) {
      suggestions.push({
        id: data.id,
        label: data.data.label,
        taskId: data.data.taskId
      });
    }
  });

  const schema = yup.object().shape({
    task: yup
      .string()
      .required(t("TaskMsg")),
    parameter: yup
      .string()
      .required(t("ParamMsg")),
    targetUnitValue: yup
      .string()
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
    setValue("unit", props.unitValue[0]?.label);
  }, []);

  useEffect(() => {
    if (paramValue !== "") {
      setParamValue("");
      setTargetValue(t("BoundDataMsg"));
    }
  }, [taskValue]);

  useEffect(() => {
    const pVal = paramValue?.split("(")[0]?.trim();
    if (pVal === "") {
      setSourceTargetUnit(false);
      setTargetValue(t("BoundDataMsg"));
    }
    if (output.hasOwnProperty(pVal)) {
      setPath(output[pVal].path);
      setValue("boundValue", output[pVal].VALUE);
      setTargetValue(output[pVal].VALUE ? output[pVal].VALUE : EMPTY_VAL);
      const targetUnitVal = getValues("unit");
      if (targetUnitVal && output[pVal].guiunit && targetUnitVal !== output[pVal].guiunit) {
        setSourceTargetUnit(true);
      }
    }
  }, [paramValue]);

  useEffect(() => {
    if (sourceTargetUnit && targetValue && unitTargetValue) {
      // if(num)
      const result = eval(targetValue + operator + unitTargetValue);
      console.log(typeof targetValue, "unitTargetValue=> called", typeof unitTargetValue, operator, result);
    }

  }, [unitTargetValue, operator]);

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
    focusNextElement();
  };

  const handleSelection = (e, val) => {
    setOpen(false);
    setTaskValue(val.label);
    inputRef?.current?.focus();
    getTaskDetails({
      variables: {
        "objects": {
          "workspace_id": props.workspaceId,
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
      const result = Object.entries(outputData).map((data) => {
        return `${data[0]} (${data[1].VALUE ? data[1].VALUE : "--"} ${data[1].guiunit ? data[1].guiunit : ""})`
      });
      setParameter(result);
      focusNextElement();
    }).catch((err) => {
      console.log(err)
    })
  };

  const handleClose = () => {
    props.setOpenDataBindingDialog(false);
    props.setUnitValue([]);
  };

  const onSubmit = (data) => {
    props.boundDataCallBack(data, path);
    props.setOpenDataBindingDialog(false);
    props.setUnitValue([]);
  }

  return {
    handleChange, handleSelection, open, suggestionList, setSuggestionList, taskValue, openParam,
    setOpenParam, setTaskValue, inputRef, setOpen, paramValue, inputParamRef, handleParamChange, setUnitTargetValue,
    handleParamSelection, suggestionParamList, handleClose, handleSubmit, parseStatusMessage, parseStatus,
    onSubmit, control, setValue, targetValue, sourceTargetUnit, setOperator, operatorDropdownValue
  };

};
export default useDataBinding;
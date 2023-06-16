import { useState, useRef, useEffect } from "react";
import { GET_TASK_DETAILS, GET_INTEGRATOR_DATA } from "../../../core/services/dataService/workSpace/queries";
import { useLazyQuery } from "@apollo/client";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { VALID, INVALID, TASK, EMPTY_VAL, BIND_VALUE, FLOAT, BIND_PARAM, BIND_TASK, INITIAL_OPERATOR_VALUE, CLICK_AWAY, ERROR, CUSTOM_EDGE, AC_DC_ARRESTOR_TASKIDS } from "../../../core/constants";
import { createParametersForBinding } from "../../../core/utilities/dataModelUtilities";
import { focusNextElement } from "../../../core/utilities/focusNextElement";
import { useTranslation } from 'react-i18next';
import { INFINITY, TARGET_UNIT_DEFAULT_VALUE,SIPL,LIPL } from '../../../core/constants';
import { useSelector } from "react-redux";
import { getAliasesData } from "../../../pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { evaluate } from 'core/utilities/misc';
import { taskExecutionStatus, taskNodeTypes } from "core/enums";
import { arresterTaskIdExists } from "core/utilities/arresterTableUtilities";

const useDataBinding = (props) => {
  const suggestions = [];
  const { t } = useTranslation();
  const [parameter, setParameter] = useState([]);
  const [open, setOpen] = useState(false);
  const [openParam, setOpenParam] = useState(false);
  const [suggestionParamList, setSuggestionParamList] = useState([]);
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
  const [sourceParamValue, setSourceParamValue] = useState(EMPTY_VAL);
  const [sourceParamUnitValue, setSourceParamUnitValue] = useState("");
  const [taskName, setTaskName] = useState("");
  const [operatorList, setOperatorList] = useState(INITIAL_OPERATOR_VALUE);
  const [isEditBinding, setIsEditBinding] = useState(props?.bindingItemData?.value?.isBinding ? 1 : null);

  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState('default');
  const [snackMessage, setSnackMessage] = useState('');
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const [targetUnit, setTargetUnit] = useState('');
  const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const [invalidTaskName, setInvalidTaskName] = useState(false);
  const [invalidParameter, setInvalidParameter] = useState(false);
  const [getIntegratorDetails, { loading: resourceIntLoading }] = useLazyQuery(GET_INTEGRATOR_DATA, { fetchPolicy: 'no-cache' });

  // Fill all node details in suggestion
  props.nodes?.filter((arr) => {
    if ((arr.type === TASK.toLowerCase() || arr.type === taskNodeTypes.integrator) && !arr.selected) {
      suggestions.push({
        id: arr.id,
        label: arr.data.label.toString().trim(),
        taskId: arr.data.taskId,
        status: arr?.data?.current_status,
        groupID: arr?.data?.study_resource_group_id
      });
    }
  });

  const [taskValue, setTaskValue] = useState(props?.sourceNodeName ? props?.sourceNodeName : "");
  const [suggestionList, setSuggestionList] = useState(suggestions);
  // Form validation
  const schema = yup.object().shape({
    task: yup
      .string()
      .required(t("TaskMsg")),
    boundValue: yup
      .mixed()
      .test('is-not-infinity', t("TargetValueErrorMessage"), (value) => value !== INFINITY),
    parameter: yup
      .string()
      .required(t("ParamMsg")),
    targetUnitOperatorValue: yup
      .string()
      .required(t("OperatorMsg")),
    Unit: yup
      .string()
      .when([], {
        is: () => props.unitValue.length !== 0,
        then: yup.string().required(t("UnitMsg")),
        otherwise: yup.string().notRequired()
      }),
    targetUnitValue: yup
      .string()
      .trim()
      .required(t("EnterValue"))
  });

  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    getValues
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      targetUnitOperatorValue: operator,
      targetUnitValue: unitTargetValue
    }
  });

  // set target unit value initially
  useEffect(() => {
    props?.unitValue?.forEach((val) => {
      if (val.selected) {
        setValue(t("Unit"), val.label);
        setTargetUnit(val.label);
      }
    });
    setValue(t("targetUnitValue"), TARGET_UNIT_DEFAULT_VALUE);
    setValue(BIND_TASK, props?.sourceNodeName ? props?.sourceNodeName : "");

    if (props?.sourceNodeName) {
      workSpaceSliceInfo?.handleEdgesOnEdit(props?.sourceNodeName)
    }

  }, []);

  const showFilteredObjectList = (outputData, title) => {
    if(title.startsWith(LIPL) || title.startsWith(SIPL)){
      let searchingKey = `output_${title.split("_").shift()}`
      return Object.entries(outputData).filter((data)=>data[0] === searchingKey).map((data) =>({ "label": `${data[0]} (${data[1].VALUE ? data[1].VALUE : "--"} ${data[1].guiunit ? data[1].guiunit : ""})`, "value_type": data[1].value_type }));
    } else {
      return Object.entries(outputData).filter((data)=>data[0] === title).map((data) =>({ "label": `${data[0]} (${data[1].VALUE ? data[1].VALUE : "--"} ${data[1].guiunit ? data[1].guiunit : ""})`, "value_type": data[1].value_type }));
    }
  }

  const getIntegratorNodeData = (arr, taskValue)=>{
    {arr?.data?.study_id && (workSpaceSliceInfo.workSpaceId || props.workspaceId) &&
      getIntegratorDetails({
        variables:
        {
          targetworkspaceid: workSpaceSliceInfo.workSpaceId || props.workspaceId,
          source_study_id: arr?.data?.study_id
        }
      }, {
        fetchPolicy: 'network-only'
      }).then((res) => {
        let outputData = {};
        let taskName = taskValue;
        setTaskName(taskName);
        createParametersForBinding(res?.data?.get_integrator_instance_data[0].pulled_jsonb, outputData, taskName);
        setOutput(outputData);
        const result = Object.entries(outputData).map((data) => {
          return ({ "label": `${data[0]} (${data[1].VALUE ? data[1].VALUE : "--"} ${data[1].guiunit ? data[1].guiunit : ""})`, "value_type": data[1].value_type });
        });
        setParameter(result);
        setSuggestionParamList(result);
        if (isEditBinding === 1) {
          const aliasesData = getAliasesData(props?.bindingItemData?.value?.value, props.inputMetaData);
          const editParamValue = `${aliasesData?.path?.split(".").pop()} (${aliasesData?.sourceValue} ${aliasesData?.sourceUnit})`;
          const operatorValue = props?.bindingItemData?.value?.unit_conversion?.operator || "*";
          setParamValue(editParamValue);
          setValue(BIND_PARAM, editParamValue);
          setOperator(operatorValue);
          setValue(t("TargetUnitOperatorValue"), operatorValue)
          let opSeletedList = [];
          operatorList.map(data => {
            opSeletedList.push({
              id: data.id,
              label: data.label,
              selected: data.label === operatorValue
            });
          });
          setOperatorList(opSeletedList);
          setUnitTargetValue(props?.bindingItemData?.value?.unit_conversion?.operand);
          setValue(t("targetUnitValue"), props?.bindingItemData?.value?.unit_conversion?.operand);
          setIsEditBinding(null);
        }
      });
    }
  }
  // clear parameter value on task change
  useEffect(() => {
    if (taskValue === "" || taskValue === undefined) {
      setParameter([]);
    }
    else {
      const slectedTaskData = suggestionList.find((data) => {
        return data?.label.toString().trim() === taskValue.toString().trim();
      });
      props.nodes?.filter((arr) => {
        if(arr?.data?.label?.trim() === taskValue?.trim() && arr?.type === taskNodeTypes.integrator){
          getIntegratorNodeData(arr, taskValue);
        }else if(arr?.data?.label?.trim() === taskValue?.trim() && arr?.type ===  TASK.toLowerCase()){
          getTaskDetails({
            variables: {
              "objects": {
                "workspace_id": workSpaceSliceInfo.workSpaceId || props.workspaceId,
                "task_instance_id": slectedTaskData?.id,
                "task_id": slectedTaskData?.taskId,
              }
            }
          }, {
            fetchPolicy: 'network-only'
          }).then((res) => {
            let outputData = {};
            if (((res.data.get_task_instance_data[0].current_status !== taskExecutionStatus.Uninitialized || res.data.get_task_instance_data[0].current_status !== taskExecutionStatus.NotSaved) && !arresterTaskIdExists(slectedTaskData.groupID)) || ((res.data.get_task_instance_data[0].current_status === taskExecutionStatus.Draft || res.data.get_task_instance_data[0].current_status === taskExecutionStatus.Success) && arresterTaskIdExists(slectedTaskData.groupID))) {
              let taskName = taskValue;
              setTaskName(taskName);
              createParametersForBinding(res.data.get_task_instance_data[0].out_jsonb, outputData, taskName);
              setOutput(outputData);
              const result = props.isFormulaBinding ? showFilteredObjectList(outputData, props.title)
              : Object.entries(outputData).map((data) => {
                return ({ "label": `${data[0]} (${data[1].VALUE ? data[1].VALUE : "--"} ${data[1].guiunit ? data[1].guiunit : ""})`, "value_type": data[1].value_type });
              });
              setParameter(result);
              setSuggestionParamList(result);
              if (isEditBinding === 1) {
                const aliasesData = getAliasesData(props?.bindingItemData?.value?.value, props.inputMetaData);
                const editParamValue = `${aliasesData?.path?.split(".").pop()} (${aliasesData?.sourceValue} ${aliasesData?.sourceUnit})`;
                const operatorValue = props?.bindingItemData?.value?.unit_conversion?.operator || "*";
                setParamValue(editParamValue);
                setValue(BIND_PARAM, editParamValue);
                setOperator(operatorValue);
                setValue(t("TargetUnitOperatorValue"), operatorValue)
                let opSeletedList = [];
                operatorList.map(data => {
                  opSeletedList.push({
                    id: data.id,
                    label: data.label,
                    selected: data.label === operatorValue
                  });
                });
                setOperatorList(opSeletedList);
                setUnitTargetValue(props?.bindingItemData?.value?.unit_conversion?.operand);
                setValue("targetUnitValue", props?.bindingItemData?.value?.unit_conversion?.operand);
                setIsEditBinding(null);
              }
            }
          }).catch(err => {
            setParamValue("");
            setTargetValue(t("BoundDataMsg"));
          });
        }
      })
    }
    if (paramValue !== "" && isEditBinding !== 1) {
      setParamValue("");
      setTargetValue(t("BoundDataMsg"));
      setParameter([]);
    }
  }, [taskValue]);

  // Take updated value on parameter chage 
  useEffect(() => {
    if (paramValue) {
      const pVal = paramValue?.split("(")[0]?.trim();
      if (pVal === "") {
        // Unit Conversion may require in future so ot removeing this code. 
        //setSourceTargetUnit(false);
        setTargetValue(t("BoundDataMsg"));
        setUnitTargetValue(1);
      };
      if (output.hasOwnProperty(pVal)) {
        setPath(output[pVal].path);
        setValue(BIND_VALUE, output[pVal].VALUE);
        setTargetValue(output[pVal].VALUE ? output[pVal].VALUE : EMPTY_VAL);
        setSourceParamValue(output[pVal].VALUE ? output[pVal].VALUE : EMPTY_VAL);
        setSourceParamUnitValue(output[pVal].guiunit ? output[pVal].guiunit : "");
        // Unit Conversion may require in future so ot removeing this code. 
        // if (!invalidParameter && targetUnit && output[pVal].guiunit && targetUnit !== output[pVal].guiunit) {
        //   setSourceTargetUnit(true);
        //   setValue(t("TargetUnitOperatorValue"), "*", { shouldValidate: true });
        //   setOperatorList(INITIAL_OPERATOR_VALUE);
        //   setValue(t("targetUnitValue"), unitTargetValue && targetValue != t("BoundDataMsg") ? unitTargetValue : 1, { shouldValidate: true });
        //   setUnitTargetValue(unitTargetValue && targetValue != t("BoundDataMsg") ? unitTargetValue : 1);
        // } else {
        setValue(t("targetUnitValue"), 1, { shouldValidate: true });
        setUnitTargetValue(1);
        //setSourceTargetUnit(false);
        // }
      };
    } else {
      // setSourceTargetUnit(false);
      setTargetValue(t("BoundDataMsg"));
      setUnitTargetValue(1);
    };
  }, [paramValue, targetUnit, invalidParameter]);

  useEffect(() => {
    const pVal = paramValue?.split("(")[0]?.trim();
    const val = output[pVal]?.VALUE;
    if (sourceTargetUnit && targetValue != t("BoundDataMsg") && unitTargetValue && targetUnit) {
      let result;
      if (val && !isNaN(val) && !isNaN(unitTargetValue)) {
        try {
          if (operator === "-" && unitTargetValue < 0) {
            result = evaluate(val + "+" + parseFloat(unitTargetValue))
          } else if (operator === undefined) {
            result = val;
          } else {
            result = evaluate(val + operator + parseFloat(unitTargetValue))
          }
        } catch (error) {

        };
        setTargetValue(result);
        setValue(BIND_VALUE, result, { shouldValidate: true });
      }
    } else if ((unitTargetValue === '' || unitTargetValue === undefined) && targetValue !== EMPTY_VAL) {
      setTargetValue(val);
    }
  }, [unitTargetValue, operator, targetUnit]);

  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  const parseStatusMessage = (name) => {
    return errors?.[name]?.message || "";
  };

  // Handle Task change
  const handleTaskChange = (e, val) => {
    const matches = suggestions?.filter((v) => v.label.toUpperCase().startsWith(val.toUpperCase()));
    const newList = val.length >= 1 ? matches : [];
    setSuggestionList(newList);
    setOpen(newList.length > 0);
    setTaskValue(val);
    setValue(BIND_TASK, val, { shouldValidate: true });
  };

  // Handle task selection from suggestion
  const handleSelection = (e, val) => {
    setInvalidTaskName(false);
    setOpen(false);
    setTaskValue(val?.label[1]);
    inputRef?.current?.focus();
    focusNextElement();
  };

  //Handle Parameter change
  const handleParamChange = (e, val) => {
    const matches = parameter.filter((v) => v?.label?.toUpperCase().startsWith(val.toUpperCase()));
    const newList = val.length >= 1 ? matches : [];
    setValue(BIND_PARAM, val, { shouldValidate: true });
    setSuggestionParamList(newList);
    setOpenParam(newList.length > 0);
    setParamValue(val);
  };

  // Handle parameter selection from suggestion
  const handleParamSelection = (e, val) => {
    if (val.VALUETYPE !== FLOAT) {
      setVariant(ERROR);
      setSnackMessage(t("NotSupportedDataBinding"));
      setOpenSnack(true);
    }
    else {
      setInvalidParameter(false);
      setOpenParam(false);
      setParamValue(val.label);
      inputParamRef?.current?.focus();
      focusNextElement();
    }
  };

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  //Dialog close handle
  const handleClose = () => {
    if (workSpaceSliceInfo?.handleEdgesOnEdit) {
      workSpaceSliceInfo?.handleEdgesOnEdit()
    }
    props.setOpenDataBindingDialog(false);
    props.setUnitValue([]);
    props.setBindingItemData({});
    props.setSourceNodeName("");
  };

  //This function is created to check weather parameter entered in textbox is correct parameter or not
  const parameterValidation = (e, paramValues, value) => {
    let param = paramValues.find((item) => {
      return item.label === value
    })
    if (param && param.label === value) {
      setInvalidParameter(false);
    } else {
      setInvalidParameter(true);
    }
    handleParamChange(e, value);
  }

  const onSubmit = (data) => {
    const matches = parameter.filter((v) => v?.label?.toUpperCase() === paramValue.toUpperCase());
    const selectedSourceNode = props?.nodes?.filter(obj =>
      (obj?.type === BIND_TASK || obj?.type === taskNodeTypes.integrator) && obj?.data?.label.toString().trim() === taskName.toString().trim()
    );

    const sourceNodeId = selectedSourceNode[0]?.data?.id;

    if (sourceNodeId !== undefined && matches?.length !== 0) {
      getCanvasDetails.createEdgesFunction(sourceNodeId)
      props.boundDataCallBack(data, path, sourceParamValue, sourceParamUnitValue, sourceNodeId, taskName);
    }
  }

  return {
    handleTaskChange, handleSelection, open, suggestionList, setSuggestionList, taskValue, openParam,
    setOpenParam, setTaskValue, inputRef, setOpen, paramValue, inputParamRef, handleParamChange, setUnitTargetValue,
    handleParamSelection, suggestionParamList, handleClose, handleSubmit, parseStatusMessage, parseStatus,
    onSubmit, control, setValue, targetValue, sourceTargetUnit, setOperator, operator, unitTargetValue, operatorList,
    handleSnackClose, openSnack, variant, snackMessage, setTargetUnit, invalidTaskName, setInvalidTaskName, invalidParameter, parameterValidation
  };

};
export default useDataBinding;
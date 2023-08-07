import { useState, useEffect } from "react";
import { GET_INTEGRATOR_DATA, GET_EDIT_TASK_DETAILS } from "../../../core/services/dataService/workSpace/queries";
import { useLazyQuery } from "@apollo/client";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { VALID, INVALID, TASK, EMPTY_VAL, BIND_VALUE, BIND_PARAM, BIND_TASK, INITIAL_OPERATOR_VALUE, CLICK_AWAY, COMPLEX, MMT_TASKID } from "../../../core/constants";
import { createParametersForBinding } from "../../../core/utilities/dataModelUtilities";
import { useTranslation } from 'react-i18next';
import { INFINITY, TARGET_UNIT_DEFAULT_VALUE,SIPL,LIPL } from '../../../core/constants';
import { useSelector } from "react-redux";
import { getAliasesData } from "../../../pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { evaluate } from 'core/utilities/misc';
import { taskNodeTypes, parameterFilterRuleType } from "core/enums";


const useDataBinding = (props) => {
  const suggestions = [];
  const { t } = useTranslation();
  const [suggestionParamList, setSuggestionParamList] = useState([]);
  const [paramValue, setParamValue] = useState("");
  const [getEditTaskDetails, {loading }] = useLazyQuery(GET_EDIT_TASK_DETAILS, { fetchPolicy: 'no-cache' });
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
  const [invalidParameter, setInvalidParameter] = useState(false);
  const [getIntegratorDetails, { loading: resourceIntLoading }] = useLazyQuery(GET_INTEGRATOR_DATA, { fetchPolicy: 'no-cache' });
  const [isTaskLoading, setIsTaskLoading] = useState(false);

  // Fill all node details in suggestion
  props.nodes?.filter((arr) => {
    if ((arr.type === TASK.toLowerCase() || arr.type === taskNodeTypes.integrator) && !arr.selected) {
      suggestions.push({
        id: arr.id,
        label: arr.data.label.toString().trim(),
        taskId: arr.data.taskId,
        status: arr?.data?.current_status,
        groupID: arr?.data?.study_resource_group_id,
        selected: props?.sourceNodeName?.toString()?.trim() === arr.data.label.toString().trim()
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
    
    if (props?.sourceNodeName) {
      workSpaceSliceInfo?.handleEdgesOnEdit(props?.sourceNodeName)
    }

  }, []);

  const showFilteredObjectList = (outputData, title) => {
    if(title.startsWith(LIPL) || title.startsWith(SIPL)){
      let searchingKey = `output_${title.split("_").shift()}`
      return Object.entries(outputData)
        .filter((data) => data[0] === searchingKey)
        .map((data) => ({
          label: `${data[0]} (${data[1].VALUE ? data[1].VALUE : "--"} ${
            data[1].guiunit ? data[1].guiunit : ""
          })`,
          value: `${data[1].displayName} (${data[1].VALUE ? data[1].VALUE : "--"} ${
            data[1].guiunit ? data[1].guiunit : ""
          })`,
          value_type: data[1].value_type,
        }));
    } else {
      return Object.entries(outputData)
        .filter((data) => data[0] === title)
        .map((data) => ({
          label: `${data[0]} (${data[1].VALUE ? data[1].VALUE : "--"} ${
            data[1].guiunit ? data[1].guiunit : ""
          })`,
          value: `${data[1].displayName} (${data[1].VALUE ? data[1].VALUE : "--"} ${
            data[1].guiunit ? data[1].guiunit : ""
          })`,
          value_type: data[1].value_type,
        }));
    }
  }

 

  const showFilteredArresterParamList = (outputData) => {
    const [paramkey, paramValue] = Object.entries(outputData).find(([key]) => key === props?.taskParamValue?.task_value)
    if (paramkey != undefined && paramValue != undefined) {
      const finalParam = [{
        label: `${paramValue.displayName} (${paramValue.VALUE?.toString().length > 0 ? paramValue.VALUE : "--"} ${paramValue.guiunit ? paramValue.guiunit : ""})`,
        value: `${paramkey} (${paramValue.VALUE?.toString().length > 0 ? paramValue.VALUE : "--"} ${paramValue.guiunit ? paramValue.guiunit : ""})`,
        value_type: paramValue.value_type,
        selected: false,
        disabled: paramValue.value_type === COMPLEX ? true : false,
      }];
      return finalParam;
    }
  }

  const getIntegratorNodeData = (arr, taskValue, selectedTaskDetails)=>{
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
        setIsTaskLoading(true);
        let outputData = {};
        let taskName = taskValue;
        setValue(BIND_TASK, taskValue)
        setTaskName(taskName);
        createParametersForBinding(res?.data?.get_integrator_instance_data[0].pulled_jsonb, outputData, taskName);
        setOutput(outputData);
        let mmtKey;
        if(selectedTaskDetails?.taskId === MMT_TASKID){
          mmtKey = Object.keys(res?.data?.get_task_instance_data[0]?.out_jsonb);
        }

        let result = [];
        Object.entries(outputData).forEach((data) => {
          if (data[1]?.value_type) {
            result.push({ 
              "label": `${selectedTaskDetails?.taskId === MMT_TASKID ? (data[0]?.startsWith(mmtKey[0]) ? `${mmtKey[0]}-${data[1].displayName}` :  `${mmtKey[1]}-${data[1].displayName}`) : data[1].displayName} (${data[1].VALUE?.toString().length > 0  ? data[1].VALUE : "--"} ${(!props.isMMT && data[1].guiunit) ? data[1].guiunit : ""})`,  
              "value": `${data[0]}  (${data[1].VALUE?.toString().length > 0  ? data[1].VALUE : "--"} ${data[1].guiunit ? data[1].guiunit : ""})`,
              "value_type": data[1].value_type 
            });
          }
        });
        setSuggestionParamList(result);
        if (isEditBinding === 1) {
          const aliasesData = getAliasesData(props?.bindingItemData?.value?.value, props.inputMetaData);
          let sourceVal;
          if(aliasesData?.sourceValue === "" || aliasesData?.sourceValue === null){
            sourceVal = "--";
          }else {
            sourceVal = aliasesData?.sourceValue;
          }
          const editParamValue = `${aliasesData?.path?.split(".").pop()} (${sourceVal} ${!props.isMMT ? aliasesData?.sourceUnit : ""})`;
          const operatorValue = props?.bindingItemData?.value?.unit_conversion?.operator || "*";
          setSuggestionParamList(result.map((obj) => {
            if (editParamValue === obj?.label) {
               return { ...obj, selected: true };
            }
            return obj;
          }));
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
          setIsTaskLoading(false);
        }
        setIsTaskLoading(false);
      });
    }
  }
  // clear parameter value on task change
  useEffect(() => {
    if (taskValue === "" || taskValue === undefined) {
      setSuggestionParamList([]);
    }
    else {
      const selectedTaskDetails = suggestionList.find((data) => {
        return data?.label.toString().trim() === taskValue.toString().trim();
      });
      props.nodes?.filter((arr) => {
        if(arr?.data?.label?.trim() === taskValue?.trim() && arr?.type === taskNodeTypes.integrator){
          getIntegratorNodeData(arr, taskValue, selectedTaskDetails);
        }else if(arr?.data?.label?.trim() === taskValue?.trim() && arr?.type ===  TASK.toLowerCase()){
          setIsTaskLoading(true);
          let aliasesEditData;
          if (isEditBinding === 1) {
            aliasesEditData = getAliasesData(props?.bindingItemData?.value?.value, props.inputMetaData);
            aliasesEditData = `${aliasesEditData?.path}.displayName`
          }
          getEditTaskDetails({
            variables: {
              "objects": {
                "workspace_id": workSpaceSliceInfo.workSpaceId || props.workspaceId,
                "task_instance_id": selectedTaskDetails?.id,
                "task_id": selectedTaskDetails?.taskId,
              },
               "path": aliasesEditData ? aliasesEditData : "path"
            }
          }, {
            fetchPolicy: 'network-only'
          }).then((res) => {
            let outputData = {};
              let taskName = taskValue;
              setValue(BIND_TASK, taskValue)
              let param = res?.data?.get_task_instance_data[0]?.paramName;
              setTaskName(taskName);
              createParametersForBinding(res?.data?.get_task_instance_data[0]?.out_jsonb, outputData, taskName);
              setOutput(outputData);
              let mmtKey;
              if(selectedTaskDetails?.taskId === MMT_TASKID){
                mmtKey = Object.keys(res?.data?.get_task_instance_data[0]?.out_jsonb);
              }
              let result = [];
              switch (props?.parameterSelectionRule) {
                case parameterFilterRuleType.FormulaDialogue: result = showFilteredObjectList(outputData, props.title);
                  break;
                case  parameterFilterRuleType.ArresterDialogue: result = showFilteredArresterParamList(outputData);
                  break;
                default: result = Object.entries(outputData).map((data) => {
                  return {
                    label: `${selectedTaskDetails?.taskId === MMT_TASKID ? (data[0]?.startsWith(mmtKey[0]) ? `${mmtKey[0]}-${data[1].displayName}` :  `${mmtKey[1]}-${data[1].displayName}`) : data[1].displayName} (${data[1].VALUE?.toString().length > 0  ? data[1].VALUE : "--"} ${(!props.isMMT && data[1].guiunit) ? data[1].guiunit : ""})`,
                    value: `${data[0]} (${data[1].VALUE?.toString().length > 0 ? data[1].VALUE : "--"} ${data[1].guiunit ? data[1].guiunit : ""})`,
                    value_type: data[1].value_type,
                    selected: false,
                    disabled: data[1].value_type === COMPLEX ? true : false,
                  };
                });
              }
              setSuggestionParamList(result);
              setIsTaskLoading(false);
              if (isEditBinding === 1) {
                const aliasesData = getAliasesData(props?.bindingItemData?.value?.value, props.inputMetaData);
                let sourceVal;
                if(aliasesData?.sourceValue === "" || aliasesData?.sourceValue === null){
                  sourceVal = "--";
                }else {
                  sourceVal = aliasesData?.sourceValue;
                }
                let editParamGroup = "";
                if(selectedTaskDetails?.taskId === MMT_TASKID){
                  editParamGroup = `${aliasesData?.path?.split(".")[0]}-`;
                } 
                const editParamValue = `${aliasesData?.path?.split(".").pop()} (${sourceVal} ${!props.isMMT ? aliasesData?.sourceUnit : ""})`;
                const editParamLabel = `${editParamGroup}${param} (${sourceVal} ${!props.isMMT  ? aliasesData?.sourceUnit : ""})`;
                const operatorValue = props?.bindingItemData?.value?.unit_conversion?.operator || "*";
                setSuggestionParamList(result.map((obj) => {
                  if (editParamLabel === obj?.label) {
                     return { ...obj, selected: true };
                  }
                  return obj;
                }));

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
                setIsTaskLoading(false);
              }
              setIsTaskLoading(false);
          }).catch(err => {
            setParamValue("");
            setTargetValue(t("BoundDataMsg"));
            setIsTaskLoading(false);
          });
        }
      })
    }
    if (paramValue !== "" && isEditBinding !== 1) {
      setParamValue("");
      setTargetValue(t("BoundDataMsg"));
      setSuggestionParamList([]);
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
        setTargetValue(output[pVal].VALUE?.toString().length > 0 ? output[pVal].VALUE : EMPTY_VAL);
        setSourceParamValue(output[pVal].VALUE?.toString().length > 0 ? output[pVal].VALUE : EMPTY_VAL);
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
      };
    } else {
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
  const handleTaskChange = (val) => {
    setValue(BIND_TASK, val?.label?.props?.label, { shouldValidate: true });
    setValue(BIND_PARAM, "");
    setSuggestionParamList([]);
    setTaskValue(val?.label?.props?.label);
  };

  //Handle Parameter change
  const handleParamChange = (val) => {
    setValue(BIND_PARAM, val?.label, { shouldValidate: true });
    setParamValue(val?.value);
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
    const matches = suggestionParamList?.filter((v) => v?.value?.toUpperCase() === paramValue.toUpperCase());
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
    handleTaskChange, suggestionList, handleParamChange, suggestionParamList, handleClose, handleSubmit,
    parseStatusMessage, parseStatus, setUnitTargetValue, unitTargetValue, setOperator, onSubmit, control,
    setValue, targetValue, sourceTargetUnit, operatorList, handleSnackClose, openSnack, variant, snackMessage,
    setTargetUnit, taskValue, isTaskLoading, loading, resourceIntLoading
  };

};
export default useDataBinding;
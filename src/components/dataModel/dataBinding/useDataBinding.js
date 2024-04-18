import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { useLazyQuery } from "@apollo/client";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import {
  GET_INTEGRATOR_DATA,
  GET_EDIT_TASK_DETAILS,
} from "@core/services/dataService/workSpace/queries";
import {
  INFINITY,
  VALID,
  INVALID,
  TASK,
  EMPTY_VAL,
  BIND_VALUE,
  BIND_PARAM,
  BIND_TASK,
  INITIAL_OPERATOR_VALUE,
  MMT_TASKID,
  MCT_TASKID,
  OBJECT,
  ORIGINS,
  FLOAT,
  STRING,
  BINDING,
  CIRCULAR_CONNECTION,
  ADDITIONAL_BINDING_ERROR,
  BOOLEAN
} from "@core/constants";
import {
  getAliasesData,
  getAliasesDataWithAlias,
} from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import {
  taskNodeTypes,
  integratorStatus,
} from "@core/enums";
import { convertBindingValueToString } from "@core/utilities/misc";
import { isDimensionsAllowed } from "@core/utilities/dataModelUtilities";

const useDataBinding = (props) => {
  const suggestions = [];
  const { t } = useTranslation();
  const [suggestionParamList, setSuggestionParamList] = useState([]);
  const [paramValue, setParamValue] = useState("");
  const [getParameterList, { loading }] = useLazyQuery(GET_EDIT_TASK_DETAILS, {
    fetchPolicy: "no-cache",
  });
  const [output, setOutput] = useState({});
  const [targetValue, setTargetValue] = useState(EMPTY_VAL);
  const [sourceTargetUnit, setSourceTargetUnit] = useState(false);
  const [unitTargetValue, setUnitTargetValue] = useState(1);
  const [operator, setOperator] = useState("*");
  const [path, setPath] = useState("");
  const [sourceParamValue, setSourceParamValue] = useState(EMPTY_VAL);
  const [sourceParamUnitValue, setSourceParamUnitValue] = useState("");
  const [taskName, setTaskName] = useState("");
  const [operatorList, setOperatorList] = useState(INITIAL_OPERATOR_VALUE);
  const [paramId, setParamId] = useState();
  const [isEditBinding, setIsEditBinding] = useState(
    props?.bindingItemData?.value?.isBinding ? 1 : null
  );

  const inputMetaDataDetails = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.InputMetadata
  );
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const additional_configuration = useSelector((state) =>state.workspaceStore.canvas.selectedNode.additional_configuration);
  const isVectorValidationRequired = isDimensionsAllowed(additional_configuration);
  const isGatorVectorValidationRequired = useSelector((state) =>state.gatorStore?.gatorRenderData?.is_vector_validation);
  const nodeType = useSelector((state) => state.workspaceStore?.canvas?.selectedNode?.nodeDetails?.type)
  const [targetUnit, setTargetUnit] = useState("");
  const getCanvasDetails = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const [getIntegratorDetails, { loading: resourceIntLoading }] = useLazyQuery(
    GET_INTEGRATOR_DATA,
    { fetchPolicy: "no-cache" }
  );
  const integratorStatusNode = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.integratorStatusNode
  );
  const [isTaskLoading, setIsTaskLoading] = useState(false);
  const [isParamDropDownOpen, setIsParamDropDownOpen] = useState(false);
  const [guiUnit, setGuiUnit] = useState("");
  const [origin, setOrigin] = useState();
  const [name,setName] = useState("");

  const getNodeStatus = (nodesStatus) => {
    if (nodesStatus.type === taskNodeTypes.integrator) {
      let integratorNode = integratorStatusNode.filter((e) => e.type === "integrator")
      
      let integratorNodeStatus = []
      for (let nodeStatus of integratorNode) {
        if (nodeStatus.execution_status === integratorStatus.Available ||
          nodeStatus.execution_status === integratorStatus.Outdated) {
          integratorNodeStatus.push(integratorStatus.Outdated); 
         } else if (nodeStatus.execution_status === integratorStatus.NotAvailable ) {
             integratorNodeStatus.push(integratorStatus.NotAvailable); 
         } else if (nodeStatus.execution_status === integratorStatus.Latest) {
             integratorNodeStatus.push(integratorStatus.Latest);
         }             
       }
     return integratorNodeStatus;
   } else {
      return nodesStatus?.data?.current_status;
    }    
  };
  props.nodes?.forEach((arr) => {
    if (
      (arr.type === TASK.toLowerCase() ||
        arr.type === taskNodeTypes.integrator) &&
      !arr.selected
    ) {
      suggestions.push({
        type: arr.type.toString().trim(),
        id: arr.id,
        label: arr.data.label.toString().trim(),
        taskId: arr.data.taskId,
        status: getNodeStatus(arr),
        groupID: arr?.data?.study_resource_group_id,
        station : getCanvasDetails?.reactFlowInstance?.getNode( arr.id)?.data?.station,
        selected:
          props?.sourceNodeName?.toString()?.trim() ===
          arr.data.label.toString().trim(),
      });
    }
  });

  const [taskValue, setTaskValue] = useState(
    props?.sourceNodeName ? props?.sourceNodeName : ""
  );
  const [suggestionList, setSuggestionList] = useState(suggestions);
  // Form validation
  const schema = yup.object().shape({
    task: yup.string().required(t("TaskMsg")),
    parameter: yup.string().required(t("ParamMsg")),
    targetUnitOperatorValue: yup.string().required(t("OperatorMsg")),
  });

  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      targetUnitOperatorValue: operator,
      targetUnitValue: unitTargetValue,
    },
  });

  // set target unit value initially
  useEffect(() => {
    props?.unitValue?.forEach((val) => {
      if (val.selected) {
        setValue(t("Unit"), val.label);
        setTargetUnit(val.label);
      }
    });
    if (props?.sourceNodeName) {
      workSpaceSliceInfo?.handleEdgesOnEdit(props?.sourceNodeName);
    }
  }, []);

  const showFilteredObjectList = (outputData, parameterFilter = { origin: ORIGINS.output, parameterKey : null }) => {
    let searchingKey = parameterFilter.parameterKey;
    let parametersResult = outputData;
    if(searchingKey != null){
      parametersResult = parametersResult.filter(
        (d) => d.param_key === searchingKey && d.origin === parameterFilter.origin
      );
    }
      setOutput(parametersResult);
      return parametersResult
        .filter((data) => data.param_key === searchingKey )
        .map((data, index) => ({
          label: `${data.disp_name} (${data.value ? data.value : EMPTY_VAL} ${
            data.guiunit ? data.guiunit : ""
          })`,
          value: `${data.disp_name} (${data.value ? data.value : EMPTY_VAL} ${
            data.guiunit ? data.guiunit : ""
          })`,
          value_type: data.value_type,
          type: data.origin,
          index: index,
          path: data?.param_key,
        }));
  };

  //function for editing the data binding handler
  const editDataBindingHandler = (result) => {

    const selectedTaskDetails = suggestionList.find((data) => {
      return data?.label.toString().trim() === taskValue.toString().trim();
    });

    let aliasesData;
          if (props?.formulaBinding) {
            aliasesData = getAliasesDataWithAlias(
              props?.bindingItemData?.value?.value,
              props.aliasesData
            );
          } else {
            aliasesData = getAliasesData(
              props?.bindingItemData?.value?.value,
              props?.isVector || props.isFirstTableSelector
                ? props.aliasesData
                : inputMetaDataDetails
            );
          }
          let sourceVal;
          if (
            aliasesData?.sourceValue === "" ||
            aliasesData?.sourceValue === null
          ) {
            sourceVal = EMPTY_VAL.italics();
          } else {
            sourceVal = aliasesData?.sourceValue;
          }
          let editParamGroup = "";
          if (selectedTaskDetails?.taskId === MMT_TASKID) {
            editParamGroup = `${aliasesData?.path?.split(".")[0]}-`;
          }
          const editParamValue = `${aliasesData?.path
            ?.split(".")
            .pop()} (${sourceVal} ${
            !(props.isMMT || sourceVal === null) ? aliasesData?.sourceUnit : ""
          })`;
          const operatorValue =
            props?.bindingItemData?.value?.unit_conversion?.operator ||
            "*";
          const aliasesPath = aliasesData.path;
          const aliasesOrigin = aliasesData.origin;
          setSuggestionParamList(
            result.map((obj) => {
              if (
                aliasesPath === obj?.path &&
                aliasesOrigin === obj?.type
              ) {
                return { ...obj, selected: true };
              }
              return obj;
            })
          );
          const paramId = result.filter(
            (obj) =>
              aliasesPath === obj?.path && aliasesOrigin === obj?.type
          )[0].index;
          const origin = result.filter(
            (obj) =>
              aliasesPath === obj?.path && aliasesOrigin === obj?.type
          )[0].type;
          setParamId(paramId);
          setOrigin(origin);
          setParamValue(editParamValue);
          setValue(BIND_PARAM, editParamValue);
          setOperator(operatorValue);
          setValue(t("TargetUnitOperatorValue"), operatorValue);
          let opSeletedList = [];
          operatorList.forEach((data) => {
            opSeletedList.push({
              id: data.id,
              label: data.label,
              selected: data.label === operatorValue,
            });
          });
          setOperatorList(opSeletedList);
          setUnitTargetValue(
            props?.bindingItemData?.value?.unit_conversion?.operand
          );
          setIsEditBinding(null);
          setIsTaskLoading(false);
  }
  const targetNodeId = useSelector((store) => store?.workspaceStore?.canvas?.selectedNode?.nodeDetails?.data?.id)
  const targetNodeStation = getCanvasDetails?.reactFlowInstance?.getNode(targetNodeId)?.data?.station

  const allNodeIds = suggestionList.map((node) => {
    return node.id;
  })
  const allNodes = useSelector((store) => store.workspaceStore.canvas.workSpace.Nodes);
  const filteredNodes = allNodes.filter((node) => {
    if (allNodeIds.includes(node.id)) {
      return node;
    }
  })

  const getIntegratorNodeData = (arr, taskValue) => {
    arr?.data &&
      (workSpaceSliceInfo.workSpaceId || props.workspaceId) &&
      getIntegratorDetails(
        {
          variables: {
            aggregatorTaskInstanceId:arr.data.aggregator_instance_id,
            workspaceId:workSpaceSliceInfo.workSpaceId || props.workspaceId,
            aggregatorTableId: arr.data.tableId,
            value_type: props.valueType
          },
        },
        {
          fetchPolicy: "network-only",
        }
      ).then((res) => {
        setIsTaskLoading(true);
        let taskName = taskValue;
        setValue(BIND_TASK, taskValue);
        const data = res?.data?.fn_get_param_list_for_aggregator
        setTaskName(taskName);
        setOutput(data);
        let result = [];
        result = data?.map((d, index) => {
          return {
            label: `${d.column_source_display_name}.${d?.param_target_display_name?d?.param_target_display_name : d?.param_source_display_name} (${convertBindingValueToString(
              d.value
            )} ${d?.guiunit ? d?.guiunit : ""})`,
            value: `${d.column_source_display_name}.${d?.param_target_display_name?d?.param_target_display_name : d?.param_source_display_name} (${
              typeof d.value === OBJECT && !Array.isArray(d.value)
                ? JSON.stringify(d.value)
                : convertBindingValueToString(d.value)
            } ${d.guiunit ? d.guiunit : ""})`,
            value_type: d.value_type,
            selected: false,
            disabled: false,
            type:"integrator",
            index: index,
            path:d.cell_key
          }
        })

        if (result.length > 0) {
          setSuggestionParamList(result);
          setIsTaskLoading(false);
        }

        if (isEditBinding === 1) {
          editDataBindingHandler(result)
        }
        setIsTaskLoading(false);
      })
      .catch((err) => {
        setParamValue("");
        setTargetValue(EMPTY_VAL.italics());
        setIsTaskLoading(false);
      });
  };
  // clear parameter value on task change
  useEffect(() => {
    if (taskValue === "" || taskValue === undefined) {
      setSuggestionParamList([]);
    } else {
      const selectedTaskDetails = suggestionList.find((data) => {
        return data?.label.toString().trim() === taskValue.toString().trim();
      });
      props.nodes?.forEach((arr) => {
        if (
          arr?.data?.label?.trim() === taskValue?.trim() &&
          arr?.type === taskNodeTypes.integrator
        ) {
          getIntegratorNodeData(arr, taskValue);
        } else if (
          arr?.data?.label?.trim() === taskValue?.trim() &&
          arr?.type === TASK.toLowerCase()
        ) {
          setIsTaskLoading(true);
          let aliasesEditData;
          if (isEditBinding === 1) {
            aliasesEditData = getAliasesData(
              props?.bindingItemData?.value?.value,
              inputMetaDataDetails
            );
            aliasesEditData = `${aliasesEditData?.path}.displayName`;
          }
          getParameterList(
            {
              variables: {
                workSpaceId: workSpaceSliceInfo.workSpaceId || props.workspaceId,
                source_taskid: selectedTaskDetails?.taskId,
                source_taskinstanceid: parseFloat(selectedTaskDetails?.id),
                value_type: props.valueType,
                option_code: BINDING
              },
            },
            {
              fetchPolicy: "network-only",
            }
          )
            .then((res) => {
              let taskName = taskValue;
              setValue(BIND_TASK, taskValue);
              const data = res?.data?.fn_get_param_list_for_data_binding;
              setTaskName(taskName);
              setOutput(data);
              let result = [];
              if (props?.parameterSelectionRule) {
                result = showFilteredObjectList(data, props.parameterFilter);
              } else {
                const displayName = (d) => { return d.unique_display_name ? d.unique_display_name : d.disp_name };
                result = data.map((d, index) => {
                  return {
                    label:
                      selectedTaskDetails?.taskId === MCT_TASKID
                        ? `${displayName(d)} (${convertBindingValueToString(
                            d.value
                          )} ${d.guiunit ? d.guiunit : ""})`
                        : `${displayName(d)} (${
                            d.value?.toString().length > 0
                              ? typeof d.value === OBJECT &&
                                !Array.isArray(d.value)
                                ? JSON.stringify(d.value)
                                : d.value
                              : EMPTY_VAL
                          } ${d.guiunit ? d.guiunit : ""})`,
                    value: `${displayName(d)} (${
                      typeof d.value === OBJECT && !Array.isArray(d.value)
                        ? JSON.stringify(d.value)
                        : convertBindingValueToString(d.value)
                    } ${d.guiunit ? d.guiunit : ""})`,
                    value_type: d.value_type,
                    selected: false,
                    disabled: d.value_type !== props.valueType ? true : false,
                    type: d.origin,
                    index: index,
                    path: d.param_key,
                  };
                });
              }
              if (result.length > 0) {
                setSuggestionParamList(result);
                setIsTaskLoading(false);
              }
              if (isEditBinding === 1) {
                editDataBindingHandler(result)
              }
              setIsTaskLoading(false);
            })
            .catch((err) => {
              setParamValue("");
              setTargetValue(EMPTY_VAL.italics());
              setIsTaskLoading(false);
            });
        }
      });
    }
    if (paramValue !== "" && isEditBinding !== 1) {
      setParamValue("");
      setTargetValue(EMPTY_VAL);
      setSuggestionParamList([]);
    }
  }, [taskValue]);

  const setIntegratorParamData = () => {
    setName( (output[paramId].param_target_display_name) 
                ? output[paramId].column_source_display_name + "." + output[paramId].param_target_display_name
                : output[paramId].column_source_display_name + "." + output[paramId].param_source_display_name);
    setPath(output[paramId].cell_key);
    setValue(BIND_VALUE, output[paramId].value);
    const targetValue = convertBindingValueToString(output[paramId].value);
    const GuiUnit = `${
      output[paramId].guiunit === undefined ? "" : output[paramId].guiunit
    }`;
    setGuiUnit(GuiUnit);
    setTargetValue(targetValue.toString());
    setSourceParamValue(targetValue?.toString());
    setSourceParamUnitValue(output[paramId].guiunit ? output[paramId].guiunit : "");
    setUnitTargetValue(1);
  };

  const setTaskNodeParameter = () => {
    const index = paramId;
    const path = output[index].param_key;
    const name = output[index].unique_display_name ? output[index].unique_display_name : output[index].disp_name;
    setName(name);
    setPath(path);
    setValue(BIND_VALUE, output[index].value);
    const targetValue = convertBindingValueToString(output[index].value);
    const GuiUnit = `${
      output[index].guiunit === undefined ? "" : output[index].guiunit
    }`;
    setGuiUnit(GuiUnit);
    setTargetValue(targetValue.toString());
    setSourceParamValue(targetValue?.toString());
    setSourceParamUnitValue(output[index].guiunit ? output[index].guiunit : "");
    setUnitTargetValue(1);
  };

  // Take updated value on parameter chage
  useEffect(() => {
    if (paramValue) {
      const pVal = paramValue?.split("(")[0]?.trim();
      if (pVal === "") {
        setTargetValue(EMPTY_VAL);
        setUnitTargetValue(1);
      } else {
        props.nodes?.filter((arr) => {
          if (
            arr?.data?.label?.trim() === taskValue?.trim() &&
            arr?.type === taskNodeTypes.integrator
          ) {
            setIntegratorParamData();
          } else if (
            arr?.data?.label?.trim() === taskValue?.trim() &&
            arr?.type === TASK.toLowerCase()
          ) {
            setTaskNodeParameter();
          }
        });
      }
    } else {
      setTargetValue(EMPTY_VAL);
      setUnitTargetValue(1);
      setParamId("");
    }
  }, [paramValue, targetUnit]);

  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  const parseStatusMessage = (name) => {
    // Return the error message if it exists, or an empty string if there is no error.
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
    setValue(BIND_PARAM, val?.label?.props?.label, { shouldValidate: true });
    setParamValue(val?.value);
    setParamId(val?.id);
    setOrigin(val?.origin);
  };

  //Dialog close handle
  const handleClose = () => {
    if (workSpaceSliceInfo?.handleEdgesOnEdit) {
      workSpaceSliceInfo?.handleEdgesOnEdit();
    }
    if (props?.formulaBinding) {
      props.setIsFormulaBinding(false);
    }
    props.setOpenDataBindingDialog(false);
    props.setUnitValue([]);
    props.setBindingItemData({});
    props.setSourceNodeName("");
  };

  const checkForEdgeCreation = (sourceParamValue) => {
    if (props.valueType === STRING || props.valueType === BOOLEAN) {
      return true
    } else if (nodeType !== taskNodeTypes.aggregator) {
      if (isVectorValidationRequired){
        return true
      } else if (!isVectorValidationRequired && (!isNaN(sourceParamValue) || (isNaN(sourceParamValue) && sourceParamValue === EMPTY_VAL))){
        return true
      }
    } else if (nodeType === taskNodeTypes.aggregator) {
      if (isGatorVectorValidationRequired){
        return true
      } else if (!isGatorVectorValidationRequired && (!isNaN(sourceParamValue) || (isNaN(sourceParamValue) && sourceParamValue === EMPTY_VAL))){
        return true
      }
    } else return false
  }

  const onSubmit = (data) => {
    const matches = suggestionParamList?.filter((v) => v?.index === paramId);
    const selectedSourceNode = props?.nodes?.filter(
      (obj) =>
        (obj?.type === BIND_TASK || obj?.type === taskNodeTypes.integrator) &&
        obj?.data?.label.toString().trim() === taskName.toString().trim()
    );

    const sourceNodeId = selectedSourceNode[0]?.data?.id;
    if (sourceNodeId !== undefined && matches?.length !== 0) {
      props.boundDataCallBack(
        data,
        path,
        sourceParamValue,
        sourceParamUnitValue,
        sourceNodeId,
        taskName,
        origin,
        name
      );
      
      //here checking the values are valid or not for data bindning for iso ,convertor reactor, if not stop making edges
      let createEdges = checkForEdgeCreation(sourceParamValue);
      if (createEdges) {
        getCanvasDetails.createEdgesFunction(sourceNodeId);
      }
    }
  };
  const clearAllClickHandler = () => {
    setTaskValue("");
    setSuggestionParamList([]);
    setTargetValue(EMPTY_VAL);
    setValue(BIND_PARAM, "");
    setValue(BIND_TASK, "");
    setGuiUnit("");
  };

  const toggleCheck = (e, open) => {
    setIsParamDropDownOpen(open);
  };

  return {
    handleTaskChange,
    suggestionList,
    handleParamChange,
    suggestionParamList,
    handleClose,
    handleSubmit,
    parseStatusMessage,
    parseStatus,
    setUnitTargetValue,
    unitTargetValue,
    setOperator,
    onSubmit,
    control,
    setValue,
    targetValue,
    sourceTargetUnit,
    operatorList,
    setTargetUnit,
    taskValue,
    isTaskLoading,
    clearAllClickHandler,
    paramValue,
    toggleCheck,
    isParamDropDownOpen,
    loading,
    resourceIntLoading,
    guiUnit,
    paramId,
    setSourceTargetUnit,
    setSuggestionList,
    targetNodeStation,
    filteredNodes,
    getCanvasDetails
  };
};
export default useDataBinding;
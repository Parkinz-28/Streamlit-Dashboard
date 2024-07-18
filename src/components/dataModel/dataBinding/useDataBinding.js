import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";

import { useLazyQuery } from "@apollo/client";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  VALID,
  INVALID,
  TASK,
  EMPTY_VAL,
  BIND_VALUE,
  BIND_PARAM,
  BIND_TASK,
  INITIAL_OPERATOR_VALUE,
  MCT_TASKID,
  OBJECT,
  ORIGINS,
  STRING,
  BINDING,
  BOOLEAN,
  MMT_TASKID
} from "@core/constants";
import { taskNodeTypes } from "@core/enums";
import { convertBindingValueToString } from "@core/utilities/misc";
import { isDimensionsAllowed } from "@core/utilities/dataModelUtilities";
import {
  GET_INTEGRATOR_DATA,
  GET_EDIT_TASK_DETAILS,
  WORKSPACE_BINDING_SOURCES
} from "@core/services/dataService/workSpace/queries";
import { getAliasesData, getAliasesDataWithAlias } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";


const useDataBinding = (props) => {
  const suggestions = [];
  const { t } = useTranslation();

  const [getParameterList, { loading }] = useLazyQuery(GET_EDIT_TASK_DETAILS, {
    fetchPolicy: "no-cache",
  });
  const [workspaceBindingSources] = useLazyQuery(WORKSPACE_BINDING_SOURCES, {
    fetchPolicy: "no-cache",
  });
  const [getIntegratorDetails, { loading: resourceIntLoading }] = useLazyQuery( GET_INTEGRATOR_DATA, {
     fetchPolicy: "no-cache"
  });
  
  const [name,setName] = useState("");
  const [buttonLoader, setButtonLoader] = useState(false);
  const [path, setPath] = useState("");
  const [origin, setOrigin] = useState();
  const [paramId, setParamId] = useState();
  const [output, setOutput] = useState({});
  const [guiUnit, setGuiUnit] = useState("");
  const [taskName, setTaskName] = useState("");
  const [paramValue, setParamValue] = useState("");
  const [isTaskLoading, setIsTaskLoading] = useState(false);
  const [targetValue, setTargetValue] = useState(EMPTY_VAL);
  const [sourceTargetUnit, setSourceTargetUnit] = useState(false);
  const [isTaskDropdownOpen, setTaskDropdownOpen] = useState(false);
  const [suggestionList, setSuggestionList] = useState(suggestions);
  const [suggestionParamList, setSuggestionParamList] = useState([]);
  const [sourceParamValue, setSourceParamValue] = useState(EMPTY_VAL);
  const [sourceParamUnitValue, setSourceParamUnitValue] = useState("");
  const [isParamDropDownOpen, setIsParamDropDownOpen] = useState(false);
  const [operatorList, setOperatorList] = useState(INITIAL_OPERATOR_VALUE);
  const [isParameterDropdownOpen, setParameterDropdownOpen] = useState(false);
  const [taskValue, setTaskValue] = useState(props?.sourceNodeName ? props?.sourceNodeName : "");
  const [isEditBinding, setIsEditBinding] = useState(props?.bindingItemData?.value?.isBinding ? 1 : null);

  const inputMetaDataDetails = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.InputMetadata
  );
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const workspaceId = useSelector((store) => store.workSpaceSaveInfo.workSpaceId);
  const additional_configuration = useSelector(
    (state) =>state.workspaceStore.canvas.selectedNode.additional_configuration
  );
  const isGatorVectorValidationRequired = useSelector(
    (state) =>state.gatorStore?.gatorRenderData?.is_vector_validation
  );
  const nodeType = useSelector(
    (state) => state.workspaceStore?.canvas?.selectedNode?.nodeDetails?.type
  );
  const taskId = useSelector(
    (state) => state.workspaceStore?.canvas?.selectedNode?.nodeDetails?.data?.taskId
  );
  const getCanvasDetails = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );

  const { suggestedVariables, suggestedVariablesSource } = useSelector(
      (state) => {
        const store = state.formulasStore;
        return {
          suggestedVariables: store.suggestedVariables?.map((v) => v?.variable) || [],
          suggestedVariablesSource: store.suggestedVariables || [],
        }
      }
    );

  const isMMTNode = MMT_TASKID?.includes(taskId);
  let isVectorValidationRequired = isDimensionsAllowed(additional_configuration);
  
  const getNodeData = (nodes) => {
    const selectedData = suggestedVariablesSource.find((sv) => sv?.path === props?.title);
    const nodesDetails = props?.formulaBinding && suggestedVariables?.includes(props?.title) || selectedData?.path === props?.title ? getFormulaData(nodes) : nodes
    nodesDetails?.forEach((arr) => {
      if (
        (arr.type === TASK.toLowerCase() || arr.node_type === TASK.toLowerCase() ||
          arr.node_type === taskNodeTypes.integrator) && props.taskLabel !== arr.node_label
      ) {
        suggestions.push({
          type: arr?.node_type || arr?.type,
          id: arr?.node_id?.toString() || arr?.id,
          label: arr?.node_label || arr?.data?.label,
          taskId: arr?.task_id || arr?.data?.taskId,
          status: arr?.node_status,
          station: arr?.station_name || arr?.data?.station,
          tableId: arr?.table_id,
          selected: props?.sourceNodeName?.toString()?.trim() === arr.node_label,
          aggregatorInstanceId: arr?.aggregator_instance_id,
         });
         
         setSuggestionList(suggestions);
         
       }
    });
  };
  /* 
  fillter node for formula Dialog
  */
  const getFormulaData = (nodes) => {
    const selectedData = suggestedVariablesSource.find((sv) => sv?.variable === props?.title || sv?.path === props?.title);
    if (selectedData) {
      const taskIds = selectedData?.Predefined_variable_record.map((task) => task.task_id);
      let outputArray = nodes.filter((e) => (taskIds?.includes(e?.task_id)));
      return outputArray
    }
  };
  // Form validation
  const schema = yup.object().shape({
    task: yup.string().required(t("TaskMsg")),
    parameter: yup.string().required(t("ParamMsg")),
  });
  const targetNodeId = useSelector((store) => store?.workspaceStore?.canvas?.selectedNode?.nodeDetails?.data?.id)
  const targetNodeStation = getCanvasDetails?.reactFlowInstance?.getNode(targetNodeId)?.data?.station

  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue,
  } = useForm({
    resolver: yupResolver(schema)
  });
  useEffect(() => {
    setIsTaskLoading(true);
    workspaceBindingSources({
        variables: { "workspaceid": workspaceId , "p_target_task_instance_id" : targetNodeId}
    },
    {
      fetchPolicy: 'network-only'
    }).then((res) => {
      if(res){
        getNodeData(res?.data?.fn_get_workspace_binding_sources);
        setIsTaskLoading(false);
      }
    });
    if (props?.sourceNodeName) {
      workSpaceSliceInfo?.handleEdgesOnEdit(props?.sourceNodeName);
    }
    }, [])
 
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
          const editParamValue = `${aliasesData?.path
            ?.split(".")
            .pop()} (${sourceVal} ${
            !(isMMTNode || sourceVal === null) ? aliasesData?.sourceUnit : ""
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
          setIsEditBinding(null);
          setIsTaskLoading(false);
  }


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
      getIntegratorDetails(
        {
          variables: {
            aggregatorTaskInstanceId:arr.aggregatorInstanceId,
            workspaceId:workSpaceSliceInfo.workSpaceId || workspaceId,
            aggregatorTableId: arr.tableId,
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
        if (
          selectedTaskDetails?.label?.trim() === taskValue?.trim() &&
          selectedTaskDetails?.type === taskNodeTypes.integrator
        ) {
          getIntegratorNodeData(selectedTaskDetails, taskValue);
        } else if (
          selectedTaskDetails?.label?.trim() === taskValue?.trim() &&
          selectedTaskDetails?.type === TASK.toLowerCase()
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
                workSpaceId: workSpaceSliceInfo.workSpaceId || workspaceId,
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
              }
              if (isEditBinding === 1) {
                editDataBindingHandler(result)
              }
            })
            .catch((err) => {
              setParamValue("");
              setTargetValue(EMPTY_VAL.italics());
              setIsTaskLoading(false);
            });
            setIsTaskLoading(false);
        }
    }
    if (paramValue !== "" && isEditBinding !== 1) {
      setParamValue("");
      setTargetValue(EMPTY_VAL);
      setSuggestionParamList([]);
    }
  }, [taskValue,!suggestionList.length]);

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
  };

  // Take updated value on parameter chage
  useEffect(() => {
    if (paramValue) {
      const pVal = paramValue?.split("(")[0]?.trim();
      if (pVal === "") {
        setTargetValue(EMPTY_VAL);
      } else {
        suggestionList?.filter((arr) => {
          if (
            arr?.label?.trim() === taskValue?.trim() &&
            arr?.type === taskNodeTypes.integrator
          ) {
            setIntegratorParamData();
          } else if (
            arr?.label?.trim() === taskValue?.trim() &&
            arr?.type === TASK.toLowerCase()
          ) {
            setTaskNodeParameter();
            return true;
          }
          return false;
        });
      }
    } else {
      setTargetValue(EMPTY_VAL);
      setParamId("");
    }
  }, [paramValue]);

  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  const parseStatusMessage = (name) => {
    // Return the error message if it exists, or an empty string if there is no error.
    if(errors?.[name]?.message) {
    return errors?.[name]?.message;
     } else { 
      return "";
     }
  };

  const handleTaskDropdownToggle = (isOpen) => {
    setTaskDropdownOpen(isOpen);
    if (isOpen) {
      setParameterDropdownOpen(false);
    }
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

  const checkVectorValidationRequired = (sourceParamValue) => {
    if (!isVectorValidationRequired) {
      isVectorValidationRequired = props.parameterDetails?.value?.InputParameterDimensionType === '1D' ||  props.parameterDetails?.value?.InputParameterDimensionType === '2D'
    }
    return isVectorValidationRequired
    || (!isVectorValidationRequired
    && (!isNaN(sourceParamValue) || (isNaN(sourceParamValue) && sourceParamValue === EMPTY_VAL)));
  };

  const checkGatorVectorValidationRequired = (sourceParamValue) => {
    return isGatorVectorValidationRequired
    || (!isGatorVectorValidationRequired
    && (!isNaN(sourceParamValue) || (isNaN(sourceParamValue) && sourceParamValue === EMPTY_VAL)));
  };

  const checkForEdgeCreation = (sourceParamValue) => {
    if (props.valueType === STRING || props.valueType === BOOLEAN) {
      return true
    } 
    if (nodeType !== taskNodeTypes.aggregator) {
      return checkVectorValidationRequired(sourceParamValue);
    }
    if (nodeType === taskNodeTypes.aggregator) {
      return checkGatorVectorValidationRequired(sourceParamValue);
    }
    return false;
  }

  const onSubmit = (data) => {
    setButtonLoader(true);
    const matches = suggestionParamList?.filter((v) => v?.index === paramId);
    const selectedSourceNode = suggestionList?.filter(
      (obj) =>
        (obj?.type === BIND_TASK || obj?.type === taskNodeTypes.integrator) &&
        obj?.label.toString().trim() === taskName.toString().trim()
    );

    const sourceNodeId = selectedSourceNode[0]?.id;
    if (sourceNodeId !== undefined && matches?.length !== 0) {
      props.boundDataCallBack(
        path,
        sourceParamValue,
        sourceParamUnitValue,
        sourceNodeId,
        origin,
        name,
        setButtonLoader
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
    onSubmit,
    control,
    setValue,
    targetValue,
    sourceTargetUnit,
    operatorList,
    taskValue,
    isTaskLoading,
    clearAllClickHandler,
    paramValue,
    isParamDropDownOpen,
    loading,
    resourceIntLoading,
    guiUnit,
    paramId,
    setSourceTargetUnit,
    setSuggestionList,
    targetNodeStation,
    filteredNodes,
    getCanvasDetails,
    handleTaskDropdownToggle,
    isTaskDropdownOpen,
    isParameterDropdownOpen,
    toggleCheck,
    buttonLoader,
    isMMTNode
  };
};
export default useDataBinding;
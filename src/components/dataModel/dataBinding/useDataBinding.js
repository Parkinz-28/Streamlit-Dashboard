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
  OBJECT,
  ORIGINS,
  BINDING,
  MMT_TASKID,
  ERROR_CIRCULAR_CONNECTION
} from "@core/constants";
import { taskNodeTypes } from "@core/enums";
import { convertBindingValueToString, getSourceParameterDetails } from "@core/utilities/misc";
import { isDimensionsAllowed } from "@core/utilities/dataModelUtilities";
import useSnackBarService from "@core/utilities/useSnackBarService";
import {
  GET_INTEGRATOR_DATA,
  GET_EDIT_TASK_DETAILS,
  WORKSPACE_BINDING_SOURCES
} from "@core/services/dataService/workSpace/queries";
import { getAliasesData, getAliasesDataWithAlias } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { createSelector } from "@reduxjs/toolkit";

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
  
  const [buttonLoader, setButtonLoader] = useState(false);
  const [path, setPath] = useState("");
  const [sourceName ,setSourceName] = useState("");
  const [origin, setOrigin] = useState();
  const [paramId, setParamId] = useState();
  const [output, setOutput] = useState({});
  const [guiUnit, setGuiUnit] = useState("");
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
  const [isParameterDropdownOpen, setParameterDropdownOpen] = useState(false);
  const [taskValue, setTaskValue] = useState(props?.sourceNodeName ? props?.sourceNodeName : "");
  const [selectedTaskId, setSelectedTaskId] = useState(props?.sourceNodeId ? props?.sourceNodeId : "");
  const [isEditBinding, setIsEditBinding] = useState(props?.bindingItemData?.value?.isBinding ? 1 : null);
  const { displayErrorSnackBar } = useSnackBarService();
  const selectedNodeData = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails.data);

  const getWorkSpaceStoreData = createSelector((state)=> state.workspaceStore.canvas.selectedNode, (selectedNodeData)=> ({
    inputMetaDataDetails: selectedNodeData.InputMetadata,
    additional_configuration: selectedNodeData.additional_configuration,
    taskId: selectedNodeData?.nodeDetails?.data?.taskId,
    targetNodeId: selectedNodeData?.nodeDetails?.data?.id
  }));

  const {inputMetaDataDetails, additional_configuration, taskId, targetNodeId} = useSelector(getWorkSpaceStoreData);
  
  const getWorkSpaceSliceInfo = createSelector((state)=> state.workSpaceSaveInfo, (workSpaceInfo)=>({
    workSpaceSliceInfo : workSpaceInfo,
    workspaceId : workSpaceInfo.workSpaceId,

  }));

  const {workSpaceSliceInfo, workspaceId} = useSelector(getWorkSpaceSliceInfo);
  const isGatorVectorValidationRequired = useSelector(    
    (state) =>state.gatorStore?.gatorRenderData?.is_vector_validation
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
    if (!nodes) return;
  
    const selectedData = suggestedVariablesSource.find(
      (sv) => sv?.path === props?.title
    );
  
    const isFormulaBinding =
      props?.formulaBinding &&
      suggestedVariables?.includes(props?.title) ||
      selectedData?.path === props?.title;
  
    const nodesDetails = isFormulaBinding ? getFormulaData(nodes) : nodes;
  
    const filteredSuggestions = nodesDetails
      ?.filter((arr) => {
        const isTaskNode =
          arr.type === TASK.toLowerCase() ||
          arr.node_type === TASK.toLowerCase() ||
          arr.node_type === taskNodeTypes.integrator;
  
        const isNotSelectedNode =
          parseInt(selectedNodeData?.id) !== arr?.node_id;
  
        return isTaskNode && isNotSelectedNode;
      })
      ?.map((arr) => ({
        type: arr?.node_type || arr?.type,
        id: arr?.node_id?.toString() || arr?.id,
        label: arr?.node_label || arr?.data?.label,
        taskId: arr?.task_id || arr?.data?.taskId,
        status: arr?.node_status,
        station: arr?.station_name || arr?.data?.station,
        tableId: arr?.table_id,
        selected: selectedTaskId === arr.node_id,
        aggregatorInstanceId: arr?.aggregator_instance_id,
      }));
  
    if (filteredSuggestions?.length) {
      setSuggestionList(filteredSuggestions);
    }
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
  
  const targetNodeStation = workSpaceSliceInfo?.reactFlowInstance?.getNode(targetNodeId)?.data?.station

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
          label: `${data.disp_name} (${data.value ?? EMPTY_VAL} ${
            data.guiunit ? data.guiunit : ""
          })`,
          value: `${data.disp_name} (${data.value ?? EMPTY_VAL} ${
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
            workspaceId: workspaceId,
            aggregatorTableId: arr.tableId,
            value_type: props.valueType
          },
        },
        {
          fetchPolicy: "network-only",
        }
      ).then((res) => {
        setIsTaskLoading(true);
        setValue(BIND_TASK, taskValue);
        const data = res?.data?.fn_get_param_list_for_aggregator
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
            path:`${d?.column_id}.${d?.param_id}`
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
        return parseInt(data?.id) === parseInt(selectedTaskId);
      });
        if (
          selectedTaskDetails?.type === taskNodeTypes.integrator
        ) {
          getIntegratorNodeData(selectedTaskDetails, taskValue);
        } else if (
          selectedTaskDetails?.type === TASK.toLowerCase()
        ) {
          setIsTaskLoading(true);
          getParameterList(
            {
              variables: {
                workSpaceId:  workspaceId,
                source_taskid: selectedTaskDetails?.taskId,
                source_taskinstanceid: parseFloat(selectedTaskDetails?.id),
                value_type: props.valueType,
                option_code: BINDING,
                target_node_id: parseFloat(targetNodeId),
                target_node_metadata: inputMetaDataDetails,
                source_node_ids: "{"+parseFloat(selectedTaskDetails?.id)+"}"
              },
            },
            {
              fetchPolicy: "network-only",
            }
          )
            .then((res) => {
              const data = res?.data?.fn_get_param_list_for_data_binding;
              if (data) {
                setValue(BIND_TASK, taskValue);
                setOutput(data);
                let result = [];
                if (props?.parameterSelectionRule) {
                  result = showFilteredObjectList(data, props.parameterFilter);
                } else {
                  result = getSourceParameterDetails(data, selectedTaskDetails, props.valueType);
                }
                if (result.length > 0) {
                  setSuggestionParamList(result);
                }
                if (isEditBinding === 1) {
                  editDataBindingHandler(result)
                }
              }
              if (res?.error?.message === ERROR_CIRCULAR_CONNECTION) {
                displayErrorSnackBar(t("CircularReferenceDetected"));
              }
            })
            .catch(() => {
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
  }, [selectedTaskId, taskValue,!suggestionList.length]);

  const setIntegratorParamData = () => {
    setPath(output[paramId].cell_key);
    setSourceName(output[paramId]?.column_source_display_name +"."+ output[paramId].param_target_display_name)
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
    setSourceName(output[index].unique_display_name ? output[index].unique_display_name : output[index].disp_name)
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
    const newTaskLabel = val?.label?.props?.label;
    const newTaskId = val?.label?.props?.id;
    if (newTaskLabel !== taskValue || newTaskId !== selectedTaskId) {
      setValue(BIND_TASK, newTaskLabel, { shouldValidate: true });
      setValue(BIND_PARAM, ""); 
      setSuggestionParamList([]);
      setTaskValue(newTaskLabel); 
      setSelectedTaskId(newTaskId); 
    }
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
    if (props?.formulaBinding) {
      props.setIsFormulaBinding(false);
    }
    props.setOpenDataBindingDialog(false);
    props.setUnitValue([]);
    props.setBindingItemData({});
    props.setSourceNodeName("");
    props?.setSourceNodeId("");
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

  const onSubmit = (data) => {
    setButtonLoader(true);
    setTimeout(()=>{
      const matches = suggestionParamList?.filter((v) => v?.index === paramId);
      const selectedSourceNode = suggestionList?.filter(
        (obj) =>
          (obj?.type === BIND_TASK || obj?.type === taskNodeTypes.integrator) &&
          obj?.id === selectedTaskId
      );

      const sourceNodeId = selectedSourceNode[0]?.id;
      if (sourceNodeId !== undefined && matches?.length !== 0) {
        props.boundDataCallBack(
          path,
          sourceParamValue,
          sourceParamUnitValue,
          sourceNodeId,
          origin,
          setButtonLoader,
          sourceName
        );
      }
    },10);
  };
  const clearAllClickHandler = () => {
    setSelectedTaskId("");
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
    selectedTaskId,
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
    workSpaceSliceInfo,
    handleTaskDropdownToggle,
    isTaskDropdownOpen,
    isParameterDropdownOpen,
    toggleCheck,
    buttonLoader,
    isMMTNode
  };
};
export default useDataBinding;
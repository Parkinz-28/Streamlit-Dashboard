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
} from "core/services/dataService/workSpace/queries";
import {
  VALID,
  INVALID,
  TASK,
  EMPTY_VAL,
  BIND_VALUE,
  BIND_PARAM,
  BIND_TASK,
  INITIAL_OPERATOR_VALUE,
  MMT_TASKID,
  AGGREGATOR,
  MCT_TASKID,
  FLOAT,
} from "core/constants";
import { createParametersForBinding } from "core/utilities/dataModelUtilities";
import { INFINITY, SIPL, LIPL } from "core/constants";
import {
  getAliasesData,
  getAliasesDataWithAlias,
} from "pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import {
  taskNodeTypes,
  parameterFilterRuleType,
  integratorStatus,
} from "core/enums";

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
  const [targetUnit, setTargetUnit] = useState("");
  const getCanvasDetails = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const [getIntegratorDetails, { loading: resourceIntLoading }] = useLazyQuery(
    GET_INTEGRATOR_DATA,
    { fetchPolicy: "no-cache" }
  );
  const [isTaskLoading, setIsTaskLoading] = useState(false);
  const [isParamDropDownOpen, setIsParamDropDownOpen] = useState(false);
  const [guiUnit, setGuiUnit] = useState("");
  const [origin, setOrigin] = useState();

  const dataStatus = props?.nodes?.find((item) => {
    if (item?.type === taskNodeTypes.integrator) {
      return item?.data?.current_status;
    }
  });

  const getNodeStatus = (nodesStatus) => {
    if (nodesStatus.type === taskNodeTypes.integrator) {
      if (
        getCanvasDetails.studyStatus === integratorStatus.Latest ||
        (dataStatus?.data?.current_status &&
          dataStatus?.data?.current_status === integratorStatus.Latest)
      ) {
        return integratorStatus.Latest;
      } else if (
        getCanvasDetails.studyStatus === integratorStatus.Outdated ||
        (dataStatus?.data?.current_status &&
          dataStatus?.data?.current_status === integratorStatus.Outdated)
      ) {
        return integratorStatus.Outdated;
      } else if (
        getCanvasDetails.studyStatus === integratorStatus.NotAvailable ||
        (dataStatus?.data?.current_status &&
          dataStatus?.data?.current_status === integratorStatus.NotAvailable)
      ) {
        return integratorStatus.NotAvailable;
      } else if (
        getCanvasDetails.studyStatus === integratorStatus.Available ||
        (dataStatus?.data?.current_status &&
          dataStatus?.data?.current_status === integratorStatus.Available)
      ) {
        return integratorStatus.Available;
      }
    } else {
      return nodesStatus?.data?.current_status;
    }
  };

  const nodeDetails = props?.nodes?.map((item) => item.data);
  function filterData(taskType, studyId) {
    return nodeDetails
      .filter((item) => item.taskType === taskType && item.study_id === studyId)
      .map((item) => item.label);
  }
  const filterData1 = filterData(AGGREGATOR[1], 1);
  const filterData2 = filterData(AGGREGATOR[1], 2);
  // Fill all node details in suggestion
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
    boundValue: yup
      .mixed()
      .test(
        "is-not-infinity",
        t("TargetValueErrorMessage"),
        (value) => value !== INFINITY
      ),
    parameter: yup.string().required(t("ParamMsg")),
    targetUnitOperatorValue: yup.string().required(t("OperatorMsg")),
    Unit: yup.string().when([], {
      is: () => props.unitValue.length !== 0,
      then: yup.string().required(t("UnitMsg")),
      otherwise: yup.string().notRequired(),
    }),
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

  const showFilteredObjectList = (outputData, title) => {
    if (title.startsWith(LIPL) || title.startsWith(SIPL)) {
      let searchingKey = `output_${title.split("_").shift()}`;
      const filteredData = outputData.filter(
        (d) => d.key_name === searchingKey
      );
      setOutput(filteredData);
      return outputData
        .filter((data) => data.key_name === searchingKey)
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
          path: data.path,
        }));
    } else {
      const filteredData = outputData.filter((d) => d.disp_name === title);
      setOutput(filteredData);
      return outputData
        .filter((data) => data.disp_name === title)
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
          path: data.path,
        }));
    }
  };

  const getIntegratorNodeData = (arr, taskValue, selectedTaskDetails) => {
    arr?.data?.study_id &&
      (workSpaceSliceInfo.workSpaceId || props.workspaceId) &&
      getIntegratorDetails(
        {
          variables: {
            targetworkspaceid:
              workSpaceSliceInfo.workSpaceId || props.workspaceId,
            source_study_id: arr?.data?.study_id,
          },
        },
        {
          fetchPolicy: "network-only",
        }
      ).then((res) => {
        setIsTaskLoading(true);
        let outputData = {};
        let taskName = taskValue;
        setValue(BIND_TASK, taskValue);
        setTaskName(taskName);
        createParametersForBinding(
          res?.data?.get_integrator_instance_data[0].in_jsonb,
          outputData,
          taskName
        );
        setOutput(outputData);
        let mmtKey;
        if (selectedTaskDetails?.taskId === MMT_TASKID) {
          mmtKey = Object.keys(res?.data?.get_task_instance_data[0]?.out_jsonb);
        }

        let result = [];
        Object.entries(outputData).forEach((data, index) => {
          if (data[1]?.value_type) {
            result.push({
              label: `${
                selectedTaskDetails?.taskId === MMT_TASKID
                  ? data[0]?.startsWith(mmtKey[0])
                    ? `${mmtKey[0]}-${data[1].displayName}`
                    : `${mmtKey[1]}-${data[1].displayName}`
                  : data[1].displayName
              } (${
                data[1].VALUE?.toString().length > 0 ? data[1].VALUE : EMPTY_VAL
              } ${!props.isMMT && data[1].guiunit ? data[1].guiunit : ""})`,
              value: `${data[0]}  (${
                data[1].VALUE?.toString().length > 0 ? data[1].VALUE : EMPTY_VAL
              } ${data[1].guiunit ? data[1].guiunit : ""})`,
              value_type: data[1].value_type,
              index: index,
              path: data[1]?.path,
              selected: false,
            });
          }
        });
        setSuggestionParamList(result);
        if (isEditBinding === 1) {
          const aliasesData = getAliasesData(
            props?.bindingItemData?.value?.value,
            inputMetaDataDetails
          );
          let sourceVal;
          if (
            aliasesData?.sourceValue === "" ||
            aliasesData?.sourceValue === null
          ) {
            sourceVal = EMPTY_VAL;
          } else {
            sourceVal = aliasesData?.sourceValue;
          }
          const editParamValue = `${aliasesData?.path
            ?.split(".")
            .pop()} (${sourceVal} ${
            !props.isMMT ? aliasesData?.sourceUnit : ""
          })`;
          const operatorValue =
            props?.bindingItemData?.value?.unit_conversion?.operator || "*";
          setSuggestionParamList(
            result.map((obj) => {
              if (editParamValue === obj?.label) {
                return { ...obj, selected: true };
              }
              return obj;
            })
          );
          setParamValue(editParamValue);
          setValue(BIND_PARAM, editParamValue);
          setOperator(operatorValue);
          setValue(t("TargetUnitOperatorValue"), operatorValue);
          let opSeletedList = [];
          operatorList.map((data) => {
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
          getIntegratorNodeData(arr, taskValue, selectedTaskDetails);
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
                workSpaceId:
                  workSpaceSliceInfo.workSpaceId || props.workspaceId,
                taskInstanceId: selectedTaskDetails?.id,
                taskId: selectedTaskDetails?.taskId,
                target_taskid: props.targetTaskId,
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
              let mmtKey;
              if (selectedTaskDetails?.taskId === MMT_TASKID) {
                mmtKey = res?.data?.fn_get_param_list_for_data_binding;
              }
              let result = [];
              if (props?.parameterSelectionRule) {
                result = showFilteredObjectList(data, props.title);
              } else {
                result = data.map((d, index) => {
                  return {
                    label:
                      selectedTaskDetails?.taskId === MCT_TASKID
                        ? `${d.disp_name} (${
                            d.value?.toString().length > 0 ? d.value : EMPTY_VAL
                          } ${d.guiunit ? d.guiunit : ""})`
                        : selectedTaskDetails?.taskId === MMT_TASKID
                        ? `${d.group_name.trim() + "-" + d.disp_name} (${
                            d.value?.toString().length > 0 ? d.value : EMPTY_VAL
                          } ${d.guiunit ? d.guiunit : ""})`
                        : `${d.disp_name} (${
                            d.value?.toString().length > 0 ? d.value : EMPTY_VAL
                          } ${d.guiunit ? d.guiunit : ""})`,
                    value: `${d.disp_name} (${
                      d.value?.toString().length > 0 ? d.value : EMPTY_VAL
                    } ${d.guiunit ? d.guiunit : ""})`,
                    value_type: d.value_type,
                    selected: false,
                    disabled: d.value_type !== FLOAT ? true : false,
                    type: d.origin,
                    index: index,
                    path: d.path,
                  };
                });
              }
              if (result.length > 0) {
                setSuggestionParamList(result);
                setIsTaskLoading(false);
              }
              if (isEditBinding === 1) {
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
                  !props.isMMT ? aliasesData?.sourceUnit : ""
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

  const setIntegratorParamData = (pVal) => {
    setPath(output[pVal].path);
    setValue(BIND_VALUE, output[pVal].VALUE);
    const targetValue =
      output[pVal].VALUE?.toString().length > 0
        ? `${output[pVal].VALUE}`
        : `${EMPTY_VAL}`;
    const GuiUnit = `${
      output[pVal].guiunit === undefined ? "" : output[pVal].guiunit
    }`;
    setGuiUnit(GuiUnit);
    setTargetValue(targetValue.toString());
    setSourceParamValue(
      output[pVal].VALUE?.toString().length > 0 ? output[pVal].VALUE : EMPTY_VAL
    );
    setSourceParamUnitValue(output[pVal].guiunit ? output[pVal].guiunit : "");
    setUnitTargetValue(1);
  };

  const setTaskNodeParameter = () => {
    const index = paramId;
    const path = output[index].path;
    setPath(taskName + "." + path);
    setValue(BIND_VALUE, output[index].value);
    const targetValue =
      output[index].value?.toString().length > 0
        ? `${output[index].value}`
        : `${EMPTY_VAL}`;
    const GuiUnit = `${
      output[index].guiunit === undefined ? "" : output[index].guiunit
    }`;
    setGuiUnit(GuiUnit);
    setTargetValue(targetValue.toString());
    setSourceParamValue(
      output[index].value?.toString().length > 0
        ? output[index].value
        : EMPTY_VAL
    );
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
            setIntegratorParamData(pVal);
          } else if (
            arr?.data?.label?.trim() === taskValue?.trim() &&
            arr?.type === TASK.toLowerCase()
          ) {
            setTaskNodeParameter(pVal);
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
        origin
      );
      //here checking the values are valid or not for data bindning for iso ,convertor reactor, if not stop making edges
      if (isNaN(sourceParamValue) && sourceParamValue !== EMPTY_VAL) {
        return;
      } else getCanvasDetails.createEdgesFunction(sourceNodeId);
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
    filterData1,
    filterData2,
    guiUnit,
    paramId,
  };
};
export default useDataBinding;

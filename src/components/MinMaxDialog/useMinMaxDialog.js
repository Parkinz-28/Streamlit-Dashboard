import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useSearchParams } from 'react-router-dom';
import { useMsal } from "@azure/msal-react";
import { useLazyQuery } from "@apollo/client";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { INVALID, VALID, NODE_TEXT, MINMAXTOLERANCES, GROUP, PARAMETER, AGGREGATOR, ID, COMPLEX, STRING } from "@core/constants";
import { getToken } from "@core/services/authService/authService";
import { GET_TASK_DETAILS_OUTPUT } from "@core/services/dataService/workSpace/queries";
import postUpdateMinMaxToleranceRequest from "@core/services/executionService/updateMinMaxToleranceRequest";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import useConfirmationService from "@core/utilities/useConfirmationService";

const useMinMaxDialog = (props) => {
  const { t } = useTranslation();
  const { instance } = useMsal();
  const [searchParams] = useSearchParams();
  const { displayDefaultConfirmation } = useConfirmationService();
  const [task, setTask] = useState([]);
  const [taskIntancesList, setTaskIntancesList] = useState([]);
  const [taskSelected, setTaskSelected] = useState(false);
  const [parameterGroups, setParameterGroups] = useState([]);
  const [selectedTaskInstances, setSelectedTaskInstances] = useState([]);
  const [isDirty, setIsDirty] = useState(false);
  
  const [getTaskDetailsOut, { loading }] = useLazyQuery(
    GET_TASK_DETAILS_OUTPUT,
    { fetchPolicy: "no-cache" }
  );

  const outdatedPopup = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.outdatedPopup);
  const currentWorkSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);
  const getNodes = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.reactFlowInstance?.getNodes);
  const taskId = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails.data?.taskId);
  const taskInstanceId = searchParams?.get(ID);

  /**
   * Form Validation schema
   */
  let schemaDetails = {
    taskField: yup.string().required(t("taskField")),
    subTask: yup
      .array()
      .min(1, t("SelectSubTask"))
      .required(t("SelectSubTask")),
    parameter: yup
      .array()
      .min(1, t("ParameterWarningMsg"))
      .required(t("ParameterWarningMsg")),
  };

  const schema = yup.object().shape(schemaDetails);

  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
  });

  /**
   * To Get checked parameters from object
   *  @param {*} value
   */
  const getSelectedParameter = (object) => {
    const checkedData = [];
    object.forEach((group) => {
      Object.values(group).forEach((parameter) => {
        if (parameter.type === PARAMETER && parameter.checked) {
          checkedData.push(parameter);
        }
      });
    });
    return checkedData;
  };

  useEffect(() => {
    if (getNodes) {
      getTaskExecution();
    }
  }, [getNodes]);

  /**
   * To Process node data, filter the nodes to remove text node and MinMax node and to sort and remove duplicate
   */
  const getTaskExecution = () => {
    const filteredData = getNodes()?.filter(
      (v) =>
        v.type !== NODE_TEXT &&
        v.data.taskName !== MINMAXTOLERANCES &&
        v.type !== AGGREGATOR[0]
    );
    const getValues = filteredData
      .map((d) => ({
        label: d.data.taskName,
        id: d.data.id,
        workspaceid: d.data.workspaceId,
        taskid: d.data.taskId,
        selected: false,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
    let removeDuplicate = getValues.filter(
      (obj, index, self) =>
        self.findIndex((t) => t.label === obj.label) === index
    );
    setTask([...removeDuplicate]);
  };

  /**
   * To handle Task Executable drop down change
   */
  const handleTaskChange = (e, item) => {
    if (e?.selected) {
      const selected = task.map((v) => {
        if (v.id === e.id) {
          return { ...v, selected: true };
        } else {
          return { ...v, selected: false };
        }
      });
      setTask(selected);
      setTaskSelected(true);
      const filteredData = selected.filter((v) => v.selected);
      const subTask =
        filteredData.length > 0 &&
        getNodes()
          ?.filter((v) => v.data.taskName === filteredData[0].label)
          .map((d) => ({
            label: d.data.label,
            id: d.data.id,
            workspaceid: d.data.workspaceId,
            taskid: d.data.taskId,
            selected: false,
          }))
          .sort((a, b) => a.label.localeCompare(b.label));
      setTaskIntancesList(subTask);
      setSelectedTaskInstances([]);
      getTaskDetailsOutput(filteredData);
      setIsDirty(true);
    } else {
      setTaskIntancesList([]);
      setTaskSelected(false);
      setSelectedTaskInstances([]);
    }
  };

  /**
   * To handle Task instance drop down change
   * @selectedSubTaskList - it is array of selected task instance nodes
   */
  const onTaskInstanceChange = (selectedSubTaskList) => {
    setSelectedTaskInstances(selectedSubTaskList);
    setIsDirty(true);
    setValue("subTask", selectedSubTaskList, { shouldValidate: true });
  };

  /**
   * API call to get paramter data
   * @data - it is selected executable task details
   */
  const getTaskDetailsOutput = (data) => {
    getTaskDetailsOut(
      {
        variables: {
          objects: {
            workspace_id: data[0].workspaceid,
            task_id: data[0].taskid,
            task_instance_id: data[0].id,
          },
        },
      },
      {
        fetchPolicy: "network-only",
      }
    )
      .then((res) => {
        getParameterData(res);
      })
      .catch((err) => {});
  };

  /**
   * Get parameter list
   * @res - API response data
   */
  const getParameterData = (res) => {
    if (res?.data?.get_task_instance_data?.length > 0) {
      const data = res?.data?.get_task_instance_data[0]?.out_data_model;
      const getProcessedData = processObjectToArray(data);
      const filteredData = getParametersFilteredData(getProcessedData);
      setParameterGroups(filteredData);
    }
  };

  /**
   * To Process API data from Object to Array
   */
  const processObjectToArray = (modelData) => {
    if (modelData !== undefined && modelData !== null) {
      let output = [];
      Object.entries(modelData).forEach((item) => {
        const [key, value] = item;
        if (Object.keys(value).length) {
          value.pathName = key;
          output.push(value);
        }
      });
      return output;
    }
  };

  /**
   * To Filter data Based on Group
   */
  const getParametersFilteredData = (data) => {
    let output = data.filter((item) => {
      return item.type === GROUP;
    });
    const modifiedObject = output.map((group) => {
      const modifiedGroup = {};
      Object.keys(group).forEach((key) => {       
        if (group[key]?.type === PARAMETER) {
          // Removing the objects which has value type 'complex' and 'string'
          if (group[key]?.value?.value_type !== COMPLEX && group[key]?.value?.value_type !== STRING) {
              modifiedGroup[key] = group[key];
              modifiedGroup[key].checked = false;
              modifiedGroup[key].finalPath = group.pathName + "." + key;
          }
        } else {
          modifiedGroup[key] = group[key];
        }
      });
      return modifiedGroup;
    });
    output = modifiedObject.sort((a, b) => {
      return a["order"] - b["order"];
    });
    return output;
  };

  /**
   * To handle parameter checkBox change
   * @event - clicked parameter checkbox data
   */
  const parameterCheckboxChange = (event) => {
    const modifiedObject = parameterGroups.map((group) => {
      const modifiedGroup = { ...group };
      Object.keys(modifiedGroup).forEach((key) => {
        if (
          modifiedGroup[key].type === PARAMETER &&
          modifiedGroup[key].displayName === event.target.value
        ) {
          modifiedGroup[key].checked = !modifiedGroup[key].checked;
        }
      });
      return modifiedGroup;
    });
    setParameterGroups(modifiedObject);
    const selectedParameter = getSelectedParameter(modifiedObject);
    setValue("parameter", selectedParameter, { shouldValidate: true });
    setIsDirty(true);
  };

  /**
   * To Submit form data
   */
  const onSubmit = (e) => {
    const selectedParameter = getSelectedParameter(parameterGroups);
    const error = Object.keys(errors).length;
    if (error) {
      return;
    } else if (taskSelected && selectedTaskInstances.length > 0 && selectedParameter.length > 0){
        updateMMntParamterData();
        props.closeDialog();
        setIsDirty(false);
      }
  };

  /**
   * Function to display error message
   */
  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  /**
   * Function to display error message
   */
  const parseStatusMessage = (name) => {
    // Return the error message if it exists, or an empty string if there is no error.
    if(errors?.[name]?.message) {
      return errors?.[name]?.message;
       } else { 
        return "";
      }
  };

  /**
   * Function to close Dialog on Dirty check
   */
  const onMinMaxCloseClick = () => {
    if (isDirty && !outdatedPopup) {
      displayDefaultConfirmation({ message: "OnCancelConfimationMessage", onSubmitCallBackFn:() => { onConfirmationClick();} })
    } else {
      props.closeDialog();
    }
  };

  /**
   * Function to close confirmation popup
   */
  const onConfirmationClick = () => {
    setIsDirty(true);
    props.closeDialog();
  };

  /**
   * * To get the selected parameters from parameter list
   * @parameter - list of parameters against the selected executable task
   */
  const getSelectedData = (parameter) => {
    const selectedParameterData = [];
    parameter.map((group) => {
      const modifiedGroup = { ...group };
      Object.keys(modifiedGroup).forEach((key) => {
        if (
          modifiedGroup[key].type === PARAMETER &&
          modifiedGroup[key].checked
        ) {
          const getAllValue = {
            name: key,
            displayName: modifiedGroup[key].displayName,
            bindingPath: modifiedGroup[key].finalPath,
            description: modifiedGroup[key].description,
          };
          selectedParameterData.push(getAllValue);
        }
      });
    });
    return selectedParameterData;
  };

 /* Call API and update the selected parameter data */
  const updateMMntParamterData = async () => {
    const payload = {
      taskId: taskId,
      workspaceId: currentWorkSpaceId,
      taskInstanceId: taskInstanceId,
      taskInfo: {
        taskInstances: selectedTaskInstances.map((d) => ({ name: d.label, sourceNodeId: d.id })),
        parameters: getSelectedData(parameterGroups),
      },
    };
    getToken(instance, utilityServiceApiRequest).then((data) => {
      const token = data?.accessToken;
      props.setIsLoading(true);
      postUpdateMinMaxToleranceRequest(token, payload).then((response) => {
        props.handleApiResponse(response);
      });
    });
  };

  return {
    onMinMaxCloseClick,
    task,
    handleTaskChange,
    onTaskInstanceChange,
    taskIntancesList,
    parameterGroups,
    selectedTaskInstances,
    handleSubmit,
    onSubmit,
    control,
    parseStatus,
    parseStatusMessage,
    setValue,
    taskSelected,
    parameterCheckboxChange,
    loading,
    setIsDirty,
    outdatedPopup,
  };
};

export default useMinMaxDialog;
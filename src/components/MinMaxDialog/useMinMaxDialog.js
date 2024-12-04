import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useSearchParams } from 'react-router-dom';
import { useMsal } from "@azure/msal-react";
import { useLazyQuery } from "@apollo/client";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { INVALID, VALID, GROUP, PARAMETER, ID, COMPLEX, STRING, MMT_TASKID } from "@core/constants";
import { getToken } from "@core/services/authService/authService";
import { GET_TASK_DETAILS_OUTPUT, GET_TASK_LIST } from "@core/services/dataService/workSpace/queries";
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

  // Query to get parameter list
  const [getTaskDetailsOut, { loading: parameterLoading }] = useLazyQuery(
    GET_TASK_DETAILS_OUTPUT,
    { fetchPolicy: "no-cache" }
  );

  // query to get executable task & task instances list
  const [getMMntExecutableTaskList, {loading: taskLoading}] = useLazyQuery(
    GET_TASK_LIST,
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
    taskInstances: yup
      .array()
      .min(1, t("SelectSubTask"))
      .required(t("SelectSubTask"))
      .test('sub-task-instance-version-different', t("taskInstanceVersionMismatchErrorMsg"), function (currentTaskInstances) {
        // return false if different versions task instances are selected
        return !currentTaskInstances.find((x)=> x.mainTaskId !== currentTaskInstances[0].mainTaskId )
      }),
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
    resetField,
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
     getMMntExecutableTaskList(
      {
        variables: {
            p_workspace_id: currentWorkSpaceId,
        },
      },
      {
        fetchPolicy: "network-only",
      }
    )
      .then((res) => {
        if (res?.data?.get_workspace_tasks) {
          let getValues = res?.data?.get_workspace_tasks.map((d) => ({
            label: d.task_name,
            workspaceid: d.workspace_id,
            taskid: d?.tasks[0]?.taskId,
            selected: false,
            tasks: d.tasks
          })).filter((taskData)=>MMT_TASKID.indexOf(taskData?.taskid) === -1).sort((a, b) => a.label.localeCompare(b.label));
          setTask(getValues);
        }else{
          setTask([]);
        }
      })
      .catch((err) => {});
  };

  /**
   * To handle Task Executable drop down change
   */
  const handleTaskChange = (e) => {
    if (e?.selected) {
      const selected = task.map((v) => {
        if (v.taskid === e.taskid) {
          return { ...v, selected: true };
        } else {
          return { ...v, selected: false };
        }
      });

      setTask(selected);
      setTaskSelected(true);
      const filteredData = selected.find((v) => v.selected);
      if (filteredData) {
      const filteredTaskInstances = filteredData?.tasks
        .map((d) => ({
          label: d.taskInstanceName,
          workspaceid: filteredData.workspaceid,
          taskid: d.taskInstanceId,
          mainTaskId: d.taskId,
          selected: false,
        }))
        .sort((a, b) => a.label.localeCompare(b.label));
      setTaskIntancesList(filteredTaskInstances);
      setSelectedTaskInstances([]);
    }
      setIsDirty(true);

    } else {
      setTaskIntancesList([]);
      setTaskSelected(false);
      setSelectedTaskInstances([]);
    }

    //resetting error message for task instance dropdown
    resetField('taskInstances');

    //reset parameters
    if (parameterGroups?.length) {
      setParameterGroups([])
    }
  };

  /**
   * To handle Task instance drop down change
   * @selectedSubTaskList - it is array of selected task instance nodes
   */
  const onTaskInstanceChange = (selectedSubTaskList) => {
    setSelectedTaskInstances(selectedSubTaskList);
   // checking different versions, tasks instances are selected or not
    if ( selectedSubTaskList?.length && !selectedSubTaskList.find((x)=>x.mainTaskId !== selectedSubTaskList[0].mainTaskId)) {
      // calling the api function to get the parameter data
      getTaskDetailsOutput(selectedSubTaskList)
    } else {
      setParameterGroups([])
    }

    setIsDirty(true);
    setValue("taskInstances", selectedSubTaskList, { shouldValidate: true });

    //resetting error message for parameter list
    resetField("parameter")
  };

  /**
   * API call to get paramter data
   * @taskInstances - it is selected executable task details
   */
  const getTaskDetailsOutput = (taskInstances) => {
    getTaskDetailsOut(
      {
        variables: {
          objects: {
            workspace_id: currentWorkSpaceId,
            task_id: taskInstances[0].mainTaskId,
            task_instance_id: taskInstances[0].taskid,
          },
        },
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
  const parameterCheckboxChange = (parameterObject) => {
    // update the checked flag to object and setting the parameters again
    parameterObject.checked = !parameterObject.checked;
    setParameterGroups([...parameterGroups]);
    updateSelectedParameterData();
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
        taskInstances: selectedTaskInstances.map((d) => ({ name: d.label, sourceNodeId: d.taskid })),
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

  /* is all parameter checkbox change */
  const isAllParameterCheckboxChange = (event) => {
    const modifiedObject = parameterGroups.map((group) => {
      const modifiedGroup = { ...group };
      // updating checked status of all paramters
      Object.keys(modifiedGroup).forEach((key) => {
        if ( modifiedGroup[key].type === PARAMETER){
          modifiedGroup[key].checked = event.target.checked;
        }
      });
      return modifiedGroup;
    });
    setParameterGroups(modifiedObject);
    updateSelectedParameterData();
  }

  /* updated selected paramter data and run the validation*/
  const updateSelectedParameterData = () => {
    const selectedParameter = getSelectedParameter([...parameterGroups]);
    setValue("parameter", selectedParameter, { shouldValidate: true });
    setIsDirty(true);
  }


  /* check all parameters are checked or not. This is calling on every paramter checkbox check */
  const checkAllParamtersChecked = () => {
    // check all paramters are checked or not from all group
    const checkedStatusOfParamGroup = parameterGroups.map(( group ) => {
      const isAllChecked = Object.keys(group).filter((key) => group[key].type === PARAMETER).every((element) => group[element].checked === true);
      const isPartiallyChecked = Object.keys(group).filter((key) => group[key].type === PARAMETER).some((element) => group[element].checked === true);
      return { isAllChecked, isPartiallyChecked } ;
    });

    if (checkedStatusOfParamGroup?.length && checkedStatusOfParamGroup.every((element) => element.isAllChecked)) {
      return true;
    } else if (checkedStatusOfParamGroup?.length && checkedStatusOfParamGroup.some((element) => element.isPartiallyChecked)) {
      return null;
    } else {
      return false;
    }
  }

  const isAllParameterSelected = useMemo(()=>{
    return checkAllParamtersChecked()
  },[ parameterGroups ])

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
    parameterLoading,
    setIsDirty,
    outdatedPopup,
    isAllParameterSelected,
    isAllParameterCheckboxChange,
    taskLoading
  };
};

export default useMinMaxDialog;
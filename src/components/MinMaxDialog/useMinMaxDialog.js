import { useState, useCallback } from "react";
import { useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useSearchParams } from 'react-router-dom';
import { useMsal } from "@azure/msal-react";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { ID, DROPDOWN, FLOAT } from "@core/constants";
import { getToken } from "@core/services/authService/authService";
import postUpdateMinMaxToleranceRequest from "@core/services/executionService/updateMinMaxToleranceRequest";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import useConfirmationService from "@core/utilities/useConfirmationService";
import useCanvasLocked from "@customHooks/useCanvasLocked";
import { useQuery } from "@apollo/client";
import { GET_MMNT_TASK_INSTANCE_METADATA } from "@core/services/dataService/workSpace/queries";
import { Origin_ReplaceRegex } from '@core/utilities/regex';


const useMinMaxDialog = (props) => {
  const { t } = useTranslation();
  const { instance } = useMsal();
  const [searchParams] = useSearchParams();
  const { displayDefaultConfirmation } = useConfirmationService();

  const [selectedTaskType, setSelectedTaskType] = useState(null);
  const [selectedTaskInstances, setSelectedTaskInstances] = useState([]);

  const [isDirty, setIsDirty] = useState(false);

  const { isCanvasLocked } = useCanvasLocked();
  const currentWorkSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);

  const selectedCanvasNodeTaskId = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails.data?.taskId);
  const selectedCanvasNodeInstanceId = searchParams?.get(ID);

  const additionalConfigurationDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration);

  const defaultParamsList = additionalConfigurationDetails?.default_params?.[selectedTaskType?.label] || [];

  // set the initally selected data
  const [initallySelectedData, setInitallySelectedData] = useState(null);

  /**
   * Form Validation schema
   */
  let schemaDetails = {
    taskField: yup.string().required(t("MinMaxDialog.taskField")),
    taskInstances: yup
      .array()
      .min(1, t("MinMaxDialog.SelectSubTask"))
      .required(t("MinMaxDialog.SelectSubTask"))
      .test('sub-task-instance-version-different', t("MinMaxDialog.taskInstanceVersionMismatchErrorMsg"), function (currentTaskInstances) {
        // return false if different versions task instances are selected
        return !currentTaskInstances.find((x) => x.mainTaskId !== currentTaskInstances[0].mainTaskId)
      }),
    parameter: yup
      .array()
      .min(1, t("MinMaxDialog.ParameterWarningMsg"))
      .required(t("MinMaxDialog.ParameterWarningMsg"))
      .test('non-unique-param-names-or-keys', t('MinMaxDialog.ParameterNonUniqueError'), function (currentParameters) {
        if (!currentParameters?.length) { return true; }

        // Extract transformed keys and displayNames
        const keys = currentParameters.map((p) => p.key.replace(Origin_ReplaceRegex, ''));
        const displayNames = currentParameters.map((p) => p.displayName);

        // Check if either array contains duplicates
        const hasUniqueKeys = new Set(keys).size === keys.length;
        const hasUniqueDisplayNames = new Set(displayNames).size === displayNames.length;

        return hasUniqueKeys && hasUniqueDisplayNames;
      })
      //This validation check if float type parameters are selected or not with additional configuration flag
      .test('no-float-value-type-param-selected', t('MinMaxDialog.atleatOneFloatValueErrorMsg'), function (currentParameters) {
        return !(additionalConfigurationDetails?.atleasetOneFloatParamRequired && currentParameters.filter(( param ) => param?.value?.value_type === FLOAT ).length === 0)
      })
  };

  const schema = yup.object().shape(schemaDetails);
  const {
    handleSubmit,
    formState: { errors },
    control,
    getValues,
    setValue,
    resetField,
    clearErrors
  } = useForm({
    resolver: yupResolver(schema),
  });


  /**
   * To get the saved data
   * skip the query if props.isEditParameterMode is false, means modal is open for add parameter
  */
  const { loading } = useQuery(
    GET_MMNT_TASK_INSTANCE_METADATA,
    {
      variables: {
        workspace_id: currentWorkSpaceId,
        task_instance_id: selectedCanvasNodeInstanceId
      },
      fetchPolicy: "no-cache",
      skip: !props.isEditParameterMode,
      onCompleted: (res) => {
        if (res?.get_mmnt_task_instance_metadata.length) {
          //TO-DO: remove [0] once array removed
          const initallySelectedDataObj = {
            initiallySelectedTaskType: res?.get_mmnt_task_instance_metadata[0]?.tasktype,
            initallySelectedTaskInstanceIds: res?.get_mmnt_task_instance_metadata[0]?.source_node_ids,
            initallySelectedParameters: res?.get_mmnt_task_instance_metadata[0]?.param_names,
          };
          setInitallySelectedData(initallySelectedDataObj);;
        } else {
          setInitallySelectedData({});
        }
      }
    }
  );

  /**
   * To handle Task Type drop down change
   */
  const handleTaskTypeChange = (taskType, isUserChange = true) => {
    setSelectedTaskType(taskType);
    // react hook form updates
    setValue('taskField', taskType?.label || '', { shouldValidate: true });

    // resetting error message for task instance dropdown
    resetField('taskInstances');
    setSelectedTaskInstances([]);

    // this will exectute on task executable change by user
    // when the task type changes, we will no longer use anything from initially selected data
    // in the case of auto-selection of the task type without user intervention, form won't be marked dirty
    if (isUserChange) {
      // set empty to the initially selected task instance id's and parameters
      setInitallySelectedData({});
      setIsDirty(true);
    }
  };

  /**
   * To handle Task instance drop down change
   * @selectedInstances - it is array of selected task instance nodes
   */
  const onTaskInstanceChange = (selectedInstances, isUserChange = true) => {
    // hv component allows user to select all the task instances even though some are disabled
    // leading us to have to filter out the disabled task instances here. 
    const filteredSelectedInstances = selectedInstances.filter(instance => !instance.isCircularRefNode && !instance.disabled);
    setSelectedTaskInstances(filteredSelectedInstances);
    // if user changes the task instances then marking as dirty
    if (isUserChange) {
      setIsDirty(true);
    }

    setValue("taskInstances", filteredSelectedInstances, { shouldValidate: true });

    //resetting error message for parameter list
    clearErrors('parameter');
    // resetting parameter control
    resetField("parameter");
  };

  /**
   * To Submit form data
   */
  const onSubmit = (e) => {
    const error = Object.keys(errors).length;
    if (error) {
      return;
    } else if (selectedTaskType && selectedTaskInstances.length > 0 && getValues('parameter')?.length) {
      updateMMntParamterData();
      props.closeDialog();
      setIsDirty(false);
    }
  };

  /**
   * Function to close Dialog on Dirty check
   */
  const onMinMaxCloseClick = () => {
    if (isDirty && !isCanvasLocked) {
      displayDefaultConfirmation({ message: "Global.OnCancelConfimationMessage", onSubmitCallBackFn:() => { onConfirmationClick();} })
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

  /* Call API and update the selected parameter data */
  const updateMMntParamterData = async () => {
    const payload = {
      taskId: selectedCanvasNodeTaskId,
      workspaceId: currentWorkSpaceId,
      taskInstanceId: selectedCanvasNodeInstanceId,
      taskInfo: {
        taskInstances: selectedTaskInstances.map((d) => ({ name: d.taskInstanceName, sourceNodeId: d.taskInstanceId })),
        parameters: getSortedParameterList(getValues('parameter')).map(param => ({
          key: param.key,
          displayName: param.displayName,
          bindingPath: param.finalPath,
          description: param.description,
          origin: param.origin,
          valuetype: param.value.value_type,
          uitype: param.value.ui_type,
          options: param.value.ui_type === DROPDOWN ? param?.value?.options : null,
        })),
      },
    };
    getToken(instance, utilityServiceApiRequest).then((data) => {
      const token = data?.accessToken;
      props.setIsLoading(true);
      postUpdateMinMaxToleranceRequest(token, payload).then((response) => {
        props.setIsLoading(false);
        props.handleApiResponse(response);
        props.setIsLoading(false);
      });
    });
  };

  /* updated selected paramter data and run the validation*/
  const updateSelectedParameterData = useCallback((data, shouldValidate = true) => {
    setValue("parameter", data, { shouldValidate });
  }, []);

  const markFormDirty = useCallback(() => {
    setIsDirty(true);
  });

  /* return sorted parameters using 3 order values */
  const getSortedParameterList = (parameters) => {
    return parameters.sort((a, b) => {
      if (a.inputOutputGroupOrder !== b.inputOutputGroupOrder) {
          return a.inputOutputGroupOrder - b.inputOutputGroupOrder;
      } else if (a.groupOrder !== b.groupOrder) {
          return a.groupOrder - b.groupOrder;
      } else {
          return a.order - b.order;
      }
    });
  }

  return {
    onMinMaxCloseClick,
    selectedTaskType,
    handleTaskTypeChange,
    onTaskInstanceChange,
    selectedTaskInstances,
    handleSubmit,
    onSubmit,
    control,
    errors,
    setIsDirty,
    updateSelectedParameterData,
    defaultParamsList,
    initallySelectedData,
    loading,
    markFormDirty
  };
};

export default useMinMaxDialog;
import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { AccessData } from '@core/controlAccessIds';
import { Controller } from "react-hook-form";
import {
  HvGrid,
  HvLoading,
  HvDropdown,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { css } from '@emotion/css';
import { GET_TASK_LIST } from "@core/services/dataService/workSpace/queries";
import { INVALID, VALID } from "@core/constants";
import { HvDropdownWrapper } from '@core/controls/Wrappers';
import PropTypes from 'prop-types';

const styling = {
  dropDownContainer: css({
    paddingRight: "4px"
  }),
  container: css({
    paddingLeft: "16px",
    paddingRight: "16px"
  }),
  sectionTitle: css({
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    marginBottom: "8px",
    letterSpacing: "0.36px",
    paddingLeft: "16px"
  }),
  loader: css({
    width: '100%',
    margin: '20px 0'
  })
};

function SourcesSection({
  selectedTaskType,
  selectedTaskInstances,
  handleTaskTypeChange,
  onTaskInstanceChange,
  control,
  errors,
  initiallySelectedTaskTypeName,
  initallySelectedTaskInstanceIds,
}) {
  const { t } = useTranslation();

  // the first dropdown options list (these are not directly mapped to executables as MCT V2 and MCT V3 would be treated as one here)
  const [taskTypeList, setTaskTypeList] = useState([]);
  // if the additional config defines only possible task type that can be used in setup, then we don't need to show the first dropdown for selecting task type
  const isTaskTypeDropdownNotRequired = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration?.sourceNodeTypes?.length === 1);

  const currentWorkSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);
  const selectedCanvasNodeTaskId = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails.data?.taskId);

   /*
  * query to get executable task & task instances list
  */
   const { loading } = useQuery(
    GET_TASK_LIST,
    {
      variables: {
        p_workspace_id: currentWorkSpaceId,
        p_task_id: selectedCanvasNodeTaskId
      },
      fetchPolicy: "no-cache",
      onCompleted: (res) => {
        processTaskData(res?.get_workspace_tasks || []);
      }
    }
  );

  /*
  * To Process node data, filter the nodes to remove text node and MinMax node and to sort and remove duplicate
  */
  const processTaskData = (tasksFromQuery) => {
    // we would like to use a different object structure for each task type rather than using the one returned by query
    const transformedTasks = tasksFromQuery.map((task) => ({
      label: task.task_name,
      workspaceid: task.workspace_id,
      taskInstances: task.tasks.map((instance) => ({
        label: instance.taskInstanceName,
        workspaceid: task.workspaceid,
        taskid: instance.taskInstanceId,
        mainTaskId: instance.taskId,
        selected: false,
        taskName: task.task_name,
      })).sort((a, b) => a.label.localeCompare(b.label))
    })).sort((a, b) => a.label.localeCompare(b.label));

    // set the options for the first dropdown
    setTaskTypeList(transformedTasks);

    // sometimes (eg in Inex Match), we need to hide the first dropdown because there's only option possible
    // a flag in the additional config would decide this (sourceNodeTypes - which is a list of possible source task names)
    // in this particular case, we still need to automatically mark that task as selected in state (as if the user had manually chosen the option)
    if (isTaskTypeDropdownNotRequired) {
      handleTaskTypeChange(transformedTasks[0], false);
    }

    // initiallySelectedTaskTypeName: Initially selected task executable name
    // if initiallySelectedTaskTypeName is available means, it is a edit operation and emitting the intially selected task instance and task type data to parent component
    if (initiallySelectedTaskTypeName) {
      const intiallySelectedTaskData = transformedTasks.find(taskType => taskType.label === initiallySelectedTaskTypeName);
      const initallySelectedInstances = intiallySelectedTaskData.taskInstances.filter(instanceData => initallySelectedTaskInstanceIds.includes(parseInt(instanceData.taskid)));
      handleTaskTypeChange(intiallySelectedTaskData, false);
      onTaskInstanceChange(initallySelectedInstances);
    }
  }

  return (
    <>
      <HvTypography
        variant={"xxsTitle"}
        className={styling.sectionTitle}
      >
        {t("Sources")}
      </HvTypography>
      <HvGrid container spacing={1} className={styling.container}>
        {
          loading ? (<HvLoading className={styling.loader} />) : (
          <>
            {/* task type dropdown */}
            {!isTaskTypeDropdownNotRequired &&
              <HvGrid item xs={6} className={styling.dropDownContainer}>
                <Controller
                  name="taskField"
                  control={control}
                  render={({ field: { name } }) => (
                    <HvDropdownWrapper {...AccessData.selectParameters}
                      name={name}
                      id="dropdownOperator"
                      aria-label="Single selection"
                      hasTooltips={true}
                      label={t("TaskExecutableLabel")}
                      values={taskTypeList.map((taskType => ({ ...taskType, selected: taskType.label === selectedTaskType?.label })))}
                      disablePortal={true}
                      status={errors[name] ? INVALID : VALID}
                      statusMessage={errors[name]?.message || ''}
                      onChange={(e) => {
                        handleTaskTypeChange(e);
                      }}
                    />
                  )}
                />
              </HvGrid>
            }
            {/* task instance dropdown */}
            <HvGrid item xs={isTaskTypeDropdownNotRequired ? 12 : 6}>
              <Controller
                name="taskInstances"
                control={control}
                render={({ field: { name } }) => (
                  <HvDropdown
                    name={name}
                    id="SubTask-Selection"
                    aria-label="Single selection"
                    hasTooltips={true}
                    label={t("Tasks")}
                    values={selectedTaskType?.taskInstances.map((taskInstance => ({ ...taskInstance, selected: selectedTaskInstances.some((selectedTaskInstance => selectedTaskInstance.taskid === taskInstance.taskid))}))) || []}
                    placeholder={t("SelectTaskLabel")}
                    status={errors[name] ? INVALID : VALID}
                    statusMessage={errors[name]?.message || ''}
                    multiSelect
                    showSearch
                    onChange={(_evt) => {
                      onTaskInstanceChange(_evt);
                    }}
                    disabled={!selectedTaskType}
                  />
                )}
              />
            </HvGrid>
          </>
        )}
      </HvGrid>
    </>
  )
}

export default React.memo(SourcesSection);

SourcesSection.propTypes = {
  selectedTaskType: PropTypes.object,
  selectedTaskInstances: PropTypes.array,
  initallySelectedTaskInstanceIds: PropTypes.array,
  initiallySelectedTaskTypeName: PropTypes.string,
  handleTaskTypeChange: PropTypes.func,
  onTaskInstanceChange: PropTypes.func,
  control: PropTypes.object,
  errors: PropTypes.object
};
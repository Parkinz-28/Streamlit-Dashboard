import { TASK_STATUS } from "../components/constants";

export const processGroupData = (data) => {
  return {
    id: data.study_resource_group_id,
    name: data.name,
    orderby: data.order_by,
    studyId: data.study_id,
    children: processTasksData(data.tasks),
  };
};

const processTasksData = (tasks) => {
  const getMetadataValue = (metadata, key) => {
    return metadata?.find(meta => key in meta)?.[key] || "";
  };

  return tasks.map((task) => {
    const configuration = getMetadataValue(task.task_metadata, 'configuration');
    const environment = getMetadataValue(task.task_metadata, 'environment');
    return {
      id: task.task_id,
      name: task.task_name,
      configuration: configuration,
      environment: environment,
      version: `v${task.version}`,
      revision: `r${task.revision}`,
      state: task.is_decommisioned
        ? TASK_STATUS.Decommissioned
        : TASK_STATUS.Active
    };
  });
};

export const applySearchOnTaskNames = (data, searchTerm) => {
  if (!data) { return null; }

  return data.map(parent => {
    const filteredChildren = (parent.children || []).filter(child =>
      child.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return {
      ...parent,
      children: searchTerm ? filteredChildren : parent.children
    };
  }).filter(parent => parent.children.length > 0 || !searchTerm);
};

export const getTaskFormData = (data, type) => {
  switch (type) {
    case 'group':
      return {
        id: data.study_resource_group_id,
        studyId: data.study_id,
        label: data.name,
      };
    case 'configuration':
      return {
        label: data.configuration_type,
      };
    case 'environment':
      return {
        label: data.environment_name,
      };
    default:
      return {
        id: 1,
        label: "1",
      };
  }
};
import { useQuery } from "@apollo/client";
import { useSelector } from 'react-redux';
import { GET_NODEICON_BY_STUDYID } from "@core/services/dataService/workSpace/queries.js";

const useNodeIconSvg = (taskId) => {
    
  const selectedStudyId = useSelector((appStore) => appStore.predefinedTemplatesStore.selectedStudyId);
    
  const { data } = useQuery(GET_NODEICON_BY_STUDYID, {
    variables: { study_id: selectedStudyId },
  });

  const tasksDetails = data?.view_study_groups?.flatMap(group => group.tasks) ?? [];
  const taskIconName = tasksDetails?.find((task) => task?.task_id === taskId)?.node_icons;

  return taskIconName;
};

export default useNodeIconSvg;
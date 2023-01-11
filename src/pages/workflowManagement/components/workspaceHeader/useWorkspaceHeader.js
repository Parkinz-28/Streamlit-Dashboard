import { useSearchParams } from "react-router-dom";
import { useQuery, useLazyQuery } from "@apollo/client";
import { GET_ALL_PROJECTS_STAGES, GET_PROJECT_SELECTED_STUDIES } from "../../../../core/services/dataService/workSpace/queries";
import { useState } from "react";
const useWorkspaceHeader = () => {
  const [search] = useSearchParams();
  const selectedStage = search.get("type")?.toString();
  const projectId = search.get("projectId")?.toString();
  const { data: stageData } = useQuery(GET_ALL_PROJECTS_STAGES);
  const { loading: studyLoading, error: studyError, data: slectedStudies } = useQuery(GET_PROJECT_SELECTED_STUDIES, {
    variables:
    {
      project_id: projectId
    }
  });
  const [selection, setSelection] = useState(0);
  const handleStudyTabsChange = (e, index) => { setSelection(index) };
  const stage = [];
  stageData?.project_stage.map((data) => {
    stage.push({
      label: data.description,
      selected: data.description === selectedStage
    });
  })
  return { stage, selection, handleStudyTabsChange, slectedStudies, studyLoading };
}
export default useWorkspaceHeader;
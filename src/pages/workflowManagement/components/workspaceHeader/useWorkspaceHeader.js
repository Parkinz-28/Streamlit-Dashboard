import { useSearchParams } from "react-router-dom";
import { useQuery, useLazyQuery } from "@apollo/client";
import { GET_ALL_PROJECTS_STAGES, GET_PROJECT_SELECTED_STUDIES } from "../../../../core/services/dataService/workSpace/queries";
import { useEffect, useState } from "react";
const useWorkspaceHeader = (props) => {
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
  useEffect(() => {
    props.setStudyId(slectedStudies?.study[0]?.study_id);
  }, [slectedStudies])
  const handleStudyTabsChange = (e, data, index) => {
    props.setStudyId(data.study_id);
    setSelection(index)
  };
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
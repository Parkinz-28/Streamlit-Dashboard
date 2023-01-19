import { useSearchParams } from "react-router-dom";
import { useQuery, useLazyQuery } from "@apollo/client";
import { GET_ALL_PROJECTS_STAGES, GET_PROJECT_SELECTED_STUDIES } from "../../../../core/services/dataService/workSpace/queries";
import { useEffect, useState } from "react";
const useWorkspaceHeader = (props) => {
  const [search] = useSearchParams();
  const [selection, setSelection] = useState(0);
  const selectedStage = search.get("type")?.toString();
  const { data: stageData } = useQuery(GET_ALL_PROJECTS_STAGES);
  const stages = [];
 
  const handleStudyTabsChange = (e, data, index) => {
    props.setStudyId(data.study_id);
    setSelection(index)
  };

  const handleStageChange = (value) => {
    props.setStage(value);
  };
  
  stageData?.project_stage.map((data) => {
    stages.push({
      label: data.description,
      data:data.name,
      selected: data.name === selectedStage
    });
  });

  return { stages, selection, handleStudyTabsChange,handleStageChange };
}
export default useWorkspaceHeader;
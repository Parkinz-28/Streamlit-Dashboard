import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useLazyQuery } from "@apollo/client";
import { GET_ALL_PROJECTS_STAGES, GET_PROJECT_SELECTED_STUDIES } from "../../../../core/services/dataService/workSpace/queries";
import { useEffect, useState } from "react";
import ROUTECONTANT from "../../../../core/routeConstants";

const useWorkspaceHeader = (props) => {
  const [selectedStudyData, setSelectedStudyData] = useState([]);
  const { urlProjectId, urlProjectStage } = useParams();
  let navigate = useNavigate();
  const [selection, setSelection] = useState(0);
  const { data: stageData } = useQuery(GET_ALL_PROJECTS_STAGES);
  const stages = [];
  useEffect(() => {
    props.selectedStudies?.project[0]?.selected_studies?.map((data) => {
      props.selectedStudies?.study?.map((studyData, index) => {
        if (data === studyData.study_id) {
          setSelectedStudyData(oldValue => [...oldValue, studyData]);
        }
      })
    });
  }, [props.selectedStudies]);

  const handleStudyTabsChange = (e, data, index) => {
    props.setOpenDrawer(false);
    props.setPanel(false);
    props.setStudyId(data.study_id);
    setSelection(index)
  };

  const handleStageChange = (selection) => {
    stages.map(obj => selection.label === obj.label);
    props.setStage(selection.data);
    props.setOpenDrawer(false);
    props.setPanel(false);
    const id = []
    props.selectedStudies?.project[0]?.selected_studies?.map((data) => {
      props.selectedStudies?.study?.map((studyData, index) => {
        if (data === studyData.study_id) {
          id.push(studyData.study_id);
        }
      })
    });
    props.setStudyId(id[0]);
    navigate(`/${ROUTECONTANT.WORKSPACE}/${urlProjectId}/${selection.data}`)
  };

  stageData?.project_stage.map((data) => {
    stages.push({
      label: data?.description?.toUpperCase(),
      data: data.name,
      selected: data.name === props?.stage?.toUpperCase()
    });
  });

  return { stages, selection, handleStudyTabsChange, handleStageChange, selectedStudyData };
}
export default useWorkspaceHeader;
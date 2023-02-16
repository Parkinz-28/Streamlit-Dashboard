import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useLazyQuery } from "@apollo/client";
import { GET_ALL_PROJECTS_STAGES, GET_PROJECT_SELECTED_STUDIES } from "../../../../core/services/dataService/workSpace/queries";
import { useEffect, useState } from "react";
import ROUTECONTANT from "../../../../core/routeConstants";
import { STAGE, STUDY } from "../../../../core/constants";
const useWorkspaceHeader = (props) => {
  const [selectedStudyData, setSelectedStudyData] = useState([]);
  const { urlProjectId, urlProjectStage } = useParams();
  let navigate = useNavigate();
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
    if (props.studyId !== data.study_id) {
      props.setOpenDrawer(false);
      props.setPanel(false);
      props.setStudy(data);
      if (!props.saveButton) {
        if (data?.study_id !== props.studyId) {
          props.studyOrStageChange(STUDY);
          props.setIndex(index)
        }
      } else {
        props.setSelection(index)
        props.setStudyId(data.study_id);
      }
    }
  };

  const handleStageChange = (selection) => {
    stages.map(obj => selection.label === obj.label);
    props.setStage(selection.data);
    if (!props.saveButton) {
<<<<<<< HEAD
      props.setTempStage(selection.data);
      props.studyOrStageChange(STAGE);
    } else {
      props.setStage(selection.data);
      props.setStudyFlag(!props.studyFlag);
=======
      if(props.stage !== selection.data){
        props.setTempStage(selection.data);
        props.studyOrStageChange(STAGE);
      }
    } else{
       props.setStage(selection.data);
       props.setStudyFlag(!props.studyFlag);
>>>>>>> 6a0fce45c75b3774bda3d6b76307b82e271a84da
    }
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
      label: data?.description,
      data: data.name,
      selected: data.name === props?.stage?.toUpperCase()
    });
  });

  return { stages, handleStudyTabsChange, handleStageChange, selectedStudyData };
}
export default useWorkspaceHeader;
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@apollo/client";
import { GET_ALL_PROJECTS_STAGES } from "../../../../core/services/dataService/workSpace/queries";
import { useEffect, useState } from "react";
import ROUTECONTANT from "../../../../core/routeConstants";
import { STAGE, STUDY, DROPDOWN_VERSION } from "../../../../core/constants";
import { useSelector, useDispatch } from 'react-redux';
import { setMajorVersion, setSelectedDropdownVersion, setShowVersionPopup, setIsPublished } from "../../useWorkspaceManagementSlice"
import { useTranslation } from 'react-i18next';

const useWorkspaceHeader = (props) => {
  const [selectedStudyData, setSelectedStudyData] = useState([]);
  const { urlProjectId, studyShortName, projectStage } = useParams();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  let navigate = useNavigate();
  const { data: stageData } = useQuery(GET_ALL_PROJECTS_STAGES);
  const stages = [];
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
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
    props.setShowPaneContext(false);
    if (props.isDirty === true) {
      props.handleConfirmationModal();
      props.setClicked(prevState => ({
        ...props.initialClickedData,
        isStudyClicked: true
      }));
      if (data?.study_id !== props.studyId) {
        props.setStudy(data);
      }
    }
    else if (workSpaceSliceInfo?.saveDraftAggregator === true) {
      props.handleConfirmationModal();
      props.setClicked(prevState => ({
        ...props.initialClickedData,
        isStudyClicked: true
      }));
      if (data?.study_id !== props.studyId) {
        props.setStudy(data);
      }
    }
    else {
      if (props.studyId !== data.study_id) {
        props.setOpenDrawer(false);
        props.setPanel(false);
        props.setStudy(data);
        if (!props.saveButton) {
          if (data?.study_id !== props.studyId) {
            props.headerChangeHandler(STUDY);
            props.setIndex(index)
          }
        } else {
          props.setSelection(index)
          props.setStudyId(data.study_id);
          navigate(`/${ROUTECONTANT.WORKSPACE}/${urlProjectId}/${projectStage}/${data.short_name}/V${workSpaceSliceInfo?.majorVersion}`)
        }
      }
    }

  };

  const handleStageChange = (selection) => {
    props.setShowPaneContext(false)
    workSpaceSliceInfo.setTaskNodeFunc();
    if (props.isDirty === true) {
      props.handleConfirmationModal();
      props.setClicked(prevState => ({
        ...props.initialClickedData,
        isStageClicked: true
      }));
      if (props.stage !== selection.data) {
        props.setTempStage(selection.data);
        props.headerChangeHandler(STAGE);
      }
    }
    else if (workSpaceSliceInfo?.saveDraftAggregator === true) {
      props.handleConfirmationModal();
      props.setClicked(prevState => ({
        ...props.initialClickedData,
        isStageClicked: true
      }));
      if (props.stage !== selection.data) {
        props.setTempStage(selection.data);
        props.headerChangeHandler(STAGE);
      }
    }
    else {
      stages.map(obj => selection.label === obj.label);
      props.setStage(selection.data);
      if (!props.saveButton) {
        if (props.stage !== selection.data) {
          props.setTempStage(selection.data);
          props.headerChangeHandler(STAGE);
        }
      } else {
        props.setStage(selection.data);
        props.setStudyFlag(!props.studyFlag);
      }
      props.setOpenDrawer(false);
      props.setPanel(false);
      navigate(`/${ROUTECONTANT.WORKSPACE}/${urlProjectId}/${selection.data}/${studyShortName}/V${workSpaceSliceInfo?.majorVersion}`)
    }
  }

  stageData?.project_stage.map((data) => {
    stages.push({
      label: data?.description,
      data: data.name,
      selected: data.name === props?.stage?.toUpperCase()
    });
  });

  const handleVersionCreation = () => {
    props.setShowPaneContext(false);
    if (!props.saveButton || props.isDirty || workSpaceSliceInfo?.saveDraftAggregator === true) {
      props.headerChangeHandler(DROPDOWN_VERSION, true);
    } else {
      dispatch(setIsPublished(false));
      dispatch(setShowVersionPopup(true));
    }
  }

  const handleVersionChange = (selectedVersion) => {
    if (selectedVersion === undefined || selectedVersion === null || workSpaceSliceInfo?.majorVersion === selectedVersion?.label.split(" ")[1]) {
      return;
    } else {
      props.setShowPaneContext(false);
      const ver = selectedVersion?.label.split(" ");
      if (!props.saveButton || props.isDirty || workSpaceSliceInfo?.saveDraftAggregator === true) {
        props.headerChangeHandler(t("newVersion"), ver[1]);
      } else {
        dispatch(setSelectedDropdownVersion(ver[1]));
        dispatch(setMajorVersion(ver[1]));
        props.setPanel(false);
        props.setSearchParams({});
      }
    }
  };

  return { stages, handleStudyTabsChange, handleStageChange, selectedStudyData, studyShortName, handleVersionCreation, workSpaceSliceInfo, handleVersionChange };
}
export default useWorkspaceHeader;
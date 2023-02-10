import { useLazyQuery, useQuery } from "@apollo/client";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { GET_PROJECT_SELECTED_STUDIES, GET_RESOURCE_BY_STUDYID, GET_WORKSPACE_DETAIL, GET_ALL_PROJECT_ID } from "../../core/services/dataService/workSpace/queries.js";
import ROUTECONTANT from "../../core/routeConstants.js";
import { useNavigate } from "react-router-dom";
import { workspaceStageType } from "../../core/enums.js";
import { setProjectName } from "./useWorkspaceManagementSlice.js";
import { useDispatch } from 'react-redux';

const useWorkspaceManagement = (props) => {
  const { urlProjectId, urlProjectStage } = useParams();
  const [node, setNode] = useState(null);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [saveButton, setSaveButton] = useState(true);
  const [studyFlag, setStudyFlag] = useState(false);
  const [studyId, setStudyId] = useState(null);
  const [stage, setStage] = useState(urlProjectStage);
  const [getWorkspaceData] = useLazyQuery(GET_WORKSPACE_DETAIL, { fetchPolicy: 'no-cache' });
  const [getAllProjectId, { data: projectId, loading: projectloading, error: projectError }] = useLazyQuery(GET_ALL_PROJECT_ID, { fetchPolicy: 'no-cache' });
  const Navigate = useNavigate();
  const dispatch = useDispatch();
  const urlParam = urlProjectStage.toUpperCase();
  useEffect(() => {
    getAllProjectId().then((res) => {
      if (res.data.project.filter((data) => {
        return data.project_id == parseInt(urlProjectId) && data.project_id;
      }).length === 0 || !Object.values(workspaceStageType).includes(urlParam)) {
        Navigate(`/${ROUTECONTANT.NOTFOUND}`);
      };
    })
  }, [urlProjectId])

  let initialWorkspaceState = {
    "workspaceid": null,
    "workspace_jsonb": {
      "project_id": null,
      "workspaceId": null,
      "stageName": null,
      "study_id": null,
      "nodes": [],
      "edges": [],
      "viewport": {}
    }
  };
  const [currentWorkspace, setCurrentWorkspace] = useState(initialWorkspaceState);

  const { loading: studyLoading, error: studyError, data: selectedStudies, refetch } = useQuery(GET_PROJECT_SELECTED_STUDIES, {
    variables: {
      project_id: urlProjectId
    }
  });

  useEffect(() => {
    const id = []
    selectedStudies?.project[0]?.selected_studies?.map((data) => {
      selectedStudies?.study?.map((studyData, index) => {
        if (data === studyData.study_id) {
          id.push(studyData.study_id);
        }
      })
    });
    setStudyId(id[0]);
  }, [selectedStudies]);

  useEffect(() => {
    setCurrentWorkspace(initialWorkspaceState)
    getWorkspaceData({
      variables: {
        projectid: urlProjectId,
        stageName: stage,
        studyid: studyId
      }
    },
      {
        fetchPolicy: 'network-only'
      }).then((res) => {
        if (res?.data?.workspace[0]?.workspace_jsonb?.nodes?.length > 0) {
          res?.data?.workspace[0]?.workspace_jsonb?.nodes.map((val) => {
            val.selected = false
          })
        }
        setCurrentWorkspace(res?.data?.workspace && res?.data?.workspace?.length > 0 && res?.data?.workspace[0]?.workspace_jsonb ? res?.data?.workspace[0] : initialWorkspaceState);
      });
  }, [studyId, studyFlag]);
  const handleStudyChange = (id) => {
    setStudyId(id);
    refetch({
      project_id: urlProjectId
    });
  }
  const handleStageChange = (stage) => {
    setStage(stage);
  }
  const handleNodeSelection = (newNode) => {
    setNode(newNode);
  }
  return {
    node, handleNodeSelection, handleStudyChange, handleStageChange, studyId, stage, selectedStudies, currentWorkspace, setCurrentWorkspace, projectloading,
    saveButton, setSaveButton, studyFlag, setStudyFlag
  };
};

export default useWorkspaceManagement;

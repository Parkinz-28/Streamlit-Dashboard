import { useLazyQuery, useQuery } from "@apollo/client";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { GET_PROJECT_SELECTED_STUDIES, GET_RESOURCE_BY_STUDYID, GET_WORKSPACE_DETAIL } from "../../core/services/dataService/workSpace/queries.js";

const useWorkspaceManagement = (props) => {
  const [node, setNode] = useState(null);
  const [searchParams] = useSearchParams();
  const [studyId, setStudyId] = useState(null);
  
  const [stage, setStage] = useState({
    label: "",
    data: searchParams.get("type"),
    selected: true
  });

  const [getWorkspaceData] = useLazyQuery(GET_WORKSPACE_DETAIL, { fetchPolicy: 'no-cache' });
  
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
      project_id: searchParams.get("projectId")
    }
  });

  if (studyError) {
    console.log(studyError);
  }

  useEffect(() => {
    setStudyId(selectedStudies?.study[0]?.study_id);
  }, [studyLoading]);


  useEffect(() => {
    getWorkspaceData({
      variables: {
        projectid: searchParams.get("projectId"),
        stageName: stage.data,
        studyid: studyId
      }
    },
      {
        fetchPolicy: 'network-only'
      }).then((res) => {
        setCurrentWorkspace(res?.data?.workspace && res?.data?.workspace?.length > 0 && res?.data?.workspace[0]?.workspace_jsonb ? res?.data?.workspace[0] : initialWorkspaceState);
      });
  }, [studyId,stage.data]);


  const handleStudyChange = (id) => {
    setStudyId(id);
    refetch({
      project_id: searchParams.get("projectId")
    });
  }

  const handleStageChange = (stage) => {
    setStage({...stage});
    refetch({
      project_id: searchParams.get("projectId")
    });
  }

  const handleNodeSelection = (newNode) => {
    setNode(newNode);
  }

  return {
    node, handleNodeSelection, handleStudyChange, handleStageChange, studyId, stage, selectedStudies, currentWorkspace, setCurrentWorkspace
  };
};

export default useWorkspaceManagement;

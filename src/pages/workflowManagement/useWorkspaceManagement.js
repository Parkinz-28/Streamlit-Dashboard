import { useLazyQuery, useQuery } from "@apollo/client";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { GET_PROJECT_SELECTED_STUDIES, GET_RESOURCE_BY_STUDYID, GET_WORKSPACE_DETAIL } from "../../core/services/dataService/workSpace/queries.js";

const useWorkspaceManagement = (props) => {
  const { urlProjectId, urlProjectStage } = useParams();
  const [node, setNode] = useState(null);
  const [studyId, setStudyId] = useState(null);
  const [stage, setStage] = useState(urlProjectStage);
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
      project_id: urlProjectId
    }
  });

  useEffect(() => {
    setStudyId(selectedStudies?.study[0]?.study_id);
  }, [studyLoading]);

  useEffect(() => {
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
  }, [studyId, stage]);

  const handleStudyChange = (id) => {
    setStudyId(id);
    refetch({
      project_id: urlProjectId
    });
  }

  const handleStageChange = (stage) => {
    setStage(stage);
    refetch({
      project_id: urlProjectId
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

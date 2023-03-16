import { useLazyQuery, useQuery, useMutation } from "@apollo/client";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { GET_PROJECT_SELECTED_STUDIES, GET_PROJECT_NAME, GET_WORKSPACE_DETAIL, GET_ALL_PROJECT_ID } from "../../core/services/dataService/workSpace/queries.js";
import ROUTECONTANT from "../../core/routeConstants.js";
import { useNavigate } from "react-router-dom";
import { workspaceStageType } from "../../core/enums.js";
import { CREATE_WORKSPACE } from "../../core/services/dataService/workSpace/mutations";
import { setWorkSpaceStatus, setWorkspaceId  } from "./useWorkspaceManagementSlice.js";
import { useDispatch, useSelector } from 'react-redux';
import { EXPAND, NEXT_NODEID } from "../../core/constants.js";

const useWorkspaceManagement = (props) => {
  const { urlProjectId, projectStage, studyShortName } = useParams();
  const [node, setNode] = useState(null);
  const [studyFlag, setStudyFlag] = useState(false);
  const [currentProjectStatus, setCurrentProjectStatus] = useState('');
  const [studyId, setStudyId] = useState(null);
  const [stage, setStage] = useState(projectStage);
  const [selectedStudyIndex, setSelectedStudyIndex] = useState();
  const [getWorkspaceData] = useLazyQuery(GET_WORKSPACE_DETAIL, { fetchPolicy: 'no-cache' });
  const [getProjectStatus] = useLazyQuery(GET_PROJECT_NAME, { fetchPolicy: 'no-cache' })
  const [getAllProjectId, { data: projectId, loading: projectloading, error: projectError }] = useLazyQuery(GET_ALL_PROJECT_ID, { fetchPolicy: 'no-cache' });
  const Navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [createWorkSpace] = useMutation(CREATE_WORKSPACE);
  const urlParam = projectStage.toUpperCase();
  const dispatch = useDispatch();
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const isWorkSpaceSavedOrNot = workSpaceSliceInfo.isWorkSpaceSavedOrNot;
  const setWorkSpaceState = (state) => {
    dispatch(setWorkSpaceStatus(state));
  }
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
    "workspaceId": null,
    "workspace_jsonb": {
      "project_id": null,
      "workspaceId": null,
      "stageName": null,
      "study_id": null,
      "nodes": [],
      "edges": [],
      "viewport": {},
      "nextNodeId":NEXT_NODEID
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
        if (studyShortName.toUpperCase() === studyData.short_name) {
          id.push(studyData.study_id);
          setSelectedStudyIndex(index)
        }
      })
    });
    id.length ? setStudyId(id[0]) : setStudyId(selectedStudies?.project[0]?.selected_studies[0]);
  }, [selectedStudies, currentWorkspace, projectStage]);

  useEffect(()=>{
    let selectedNodeData = currentWorkspace?.workspace_jsonb?.nodes?.find((e)=>(e?.data?.label?.toLowerCase() === searchParams?.get('expand')));
    let nodeHighlightArray = currentWorkspace?.workspace_jsonb?.nodes?.map((e)=> (e?.data?.label?.toLowerCase() === searchParams?.get('expand') ? {...e, selected: true} : {...e, selected: false}))
    if(JSON.stringify(currentWorkspace?.workspace_jsonb?.nodes) !== JSON.stringify(nodeHighlightArray) && selectedNodeData != undefined){
      let viewPortY = selectedNodeData?.position?.y > 0 ? selectedNodeData?.position?.y - 100 : selectedNodeData?.position?.y;
      let viewPortX = selectedNodeData?.position?.x > 0 ? selectedNodeData?.position?.x - 500 : selectedNodeData?.position?.x;
      setCurrentWorkspace({...currentWorkspace, workspace_jsonb: {...currentWorkspace["workspace_jsonb"], nodes: nodeHighlightArray, viewport:{x: -viewPortX, y: -viewPortY, zoom: 1}}})
      setNode(selectedNodeData)
    }
    if(selectedStudyIndex === undefined && (JSON.stringify(currentWorkspace) !== JSON.stringify(initialWorkspaceState))){
      Navigate(`/${ROUTECONTANT.NOTFOUND}`);
    }
  },[currentWorkspace, selectedStudyIndex, searchParams?.get('expand')])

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
          dispatch(setWorkspaceId(res?.data?.workspace[0]?.workspace_id))
        }
        if (res?.data?.workspace?.length > 0) {
          dispatch(setWorkspaceId(res?.data?.workspace[0]?.workspace_id))
          setCurrentWorkspace(prevItems => {
            let newItems = { ...prevItems };
            res?.data?.workspace && res?.data?.workspace?.length > 0
              && res?.data?.workspace[0]?.workspace_jsonb
              ? newItems = { ...res?.data?.workspace[0], workspaceId: res?.data?.workspace[0].workspace_id }
              : newItems = { ...initialWorkspaceState, workspaceId: res?.data?.workspace[0].workspace_id };
            return newItems;
          })
        } else {
          dispatch(setWorkspaceId(res?.data?.workspace[0]?.workspace_id))
          getCreatedWorkSpace(res?.data?.workspace);
        }
      });
  }, [studyId, studyFlag, studyShortName]);

  useEffect(()=>{
    getProjectStatus({
      variables: {
        project_id: urlProjectId
      }
    },
      {
        fetchPolicy: 'network-only'
      }).then((res) => {
        if (res) {
          setCurrentProjectStatus(res?.data?.project[0]?.status);
        }
      }).catch(error => {
  
      });
  },[urlProjectId])


  const getCreatedWorkSpace = (data) => {
    createWorkSpace({
      variables: {
        objects: {
          project_id: urlProjectId,
          stage_name: stage,
          study_id: studyId
        }
      }
    }).then(res => {
      let workspace = { ...currentWorkspace };
      workspace.workspaceId = res.data.insert_workspace.returning[0].workspace_id;
      setCurrentWorkspace(workspace);
    }).catch(error => {

    });
  }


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
    isWorkSpaceSavedOrNot, setWorkSpaceState, studyFlag, setStudyFlag, selectedStudyIndex, searchParams, setSearchParams, currentProjectStatus
  };
};

export default useWorkspaceManagement;

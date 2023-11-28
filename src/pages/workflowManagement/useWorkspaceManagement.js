import { useEffect, useState } from "react";
import { useLazyQuery, useMutation } from "@apollo/client";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from 'react-redux';

import { GET_PROJECT_SELECTED_STUDIES, GET_PROJECT_NAME, GET_WORKSPACE_DETAIL, GET_ALL_PROJECT_ID } from "@core/services/dataService/workSpace/queries.js";
import ROUTECONTANT from "@core/routeConstants.js";
import { OPTIONCODES, workspaceStageType, projectStatus } from "@core/enums.js";
import { CREATE_NEW_STUDY_VERSION } from "@core/services/dataService/workSpace/mutations";
import { setWorkSpaceStatus, setWorkspaceId, setMajorVersion, setAllVersions, setSelectedDropdownVersion, getInitialEdges } from "./useWorkspaceManagementSlice.js";
import { NEXT_NODEID, EXPAND } from "@core/constants.js";
import { displayTemplates, loadSelectedStudies, resetTemplates, updateSelectedStudyId } from "@components/predefinedTemplates/store/predefinedTemplatesSlice.js";

const useWorkspaceManagement = (props) => {
  const { urlProjectId, projectStage, studyShortName } = useParams();
  const [node, setNode] = useState(null);
  const [studyFlag, setStudyFlag] = useState(false);
  const [currentProjectStatus, setCurrentProjectStatus] = useState(null);
  const [studyId, setStudyId] = useState(null);
  const [stage, setStage] = useState(projectStage);
  const [getWorkspaceData, { data: workspaceDetail, loading: workspaceloading, error: workspaceError }] = useMutation(GET_WORKSPACE_DETAIL, { fetchPolicy: 'no-cache' });
  const [getProjectStatus] = useLazyQuery(GET_PROJECT_NAME, { fetchPolicy: 'no-cache' })
  const [getAllProjectId, { data: projectId, loading: projectloading, error: projectError }] = useLazyQuery(GET_ALL_PROJECT_ID, { fetchPolicy: 'no-cache' });
  const Navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [createStudyVersionWorkSpace] = useMutation(CREATE_NEW_STUDY_VERSION);
  const urlParam = projectStage.toUpperCase();
  const dispatch = useDispatch();
  const selectedTemplateId = useSelector((appStore) => appStore.predefinedTemplatesStore.selectedTemplateId);
  const optionCode = useSelector((appStore) => appStore.predefinedTemplatesStore.optionCode);
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const currentWorkspaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);
  const isWorkSpaceSavedOrNot = workSpaceSliceInfo.isWorkSpaceSavedOrNot;
  const [isPublished, setIsPublished] = useState(false);
  const isPublishClicked = workSpaceSliceInfo.isPublished;
  const [selectedStudies, setSelectedStudies] = useState();
  const setWorkSpaceState = (state) => {
    dispatch(setWorkSpaceStatus(state));
  }
  const [getSelectedStudiesLazy, { refetch }] = useLazyQuery(GET_PROJECT_SELECTED_STUDIES, { fetchPolicy: 'network-only' });
  
  useEffect(()=>{
    if(optionCode !== null){
     createWorkSpace();
    }
  },[optionCode]);

  useEffect(() => {
    getSelectedStudiesLazy({
      variables: {
        project_id: urlProjectId
      }
    }).then((res) => {
      if (res?.data) {
        setSelectedStudies(res?.data);
        dispatch(loadSelectedStudies(res?.data));
      }
    })
    getAllProjectId().then((res) => {
      if (res.data.project.filter((data) => {
        return data.project_id == parseInt(urlProjectId) && data.project_id;
      }).length === 0 || !Object.values(workspaceStageType).includes(urlParam)) {
        Navigate(`/${ROUTECONTANT.NOTFOUND}`);
      };
    })
  }, [urlProjectId])

  const validProjectIDs = projectId?.project?.map(e => (e?.project_id.toString()));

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
      "nextNodeId": NEXT_NODEID
    }
  };
  const [currentWorkspace, setCurrentWorkspace] = useState(initialWorkspaceState);

  useEffect(() => {
    const id = []
    selectedStudies && selectedStudies?.project[0]?.selected_studies?.map((data) => {
      selectedStudies?.study?.map((studyData, index) => {
        if (studyShortName.toUpperCase() === studyData.short_name) {
          id.push(studyData.study_id);
        }
      })
    });
    id.length ? setStudyId(id[0]) : setStudyId(selectedStudies?.project[0]?.selected_studies[0]);
    const studyId = id.length ? id[0] : selectedStudies?.project[0]?.selected_studies[0];
    dispatch(updateSelectedStudyId(studyId));
  }, [selectedStudies, currentWorkspace, projectStage]);


  useEffect(() => {
    setCurrentWorkspace(initialWorkspaceState)
    {
      urlProjectId && stage && studyId &&
        getWorkspaceData({
          variables: {
            projectid: urlProjectId,
            stageName: stage.toUpperCase(),
            studyid: studyId,
            version: workSpaceSliceInfo?.selectedDropDownVersion
          }
        },
          {
            fetchPolicy: 'network-only'
          }).then((res) => {
            if (res?.data?.get_specific_or_latest_workspace_version[0]?.workspace_jsonb?.nodes?.length > 0) {
              res?.data?.get_specific_or_latest_workspace_version[0]?.workspace_jsonb?.nodes.map((val) => {
                val.selected = false
              })
              dispatch(setWorkspaceId(res?.data?.get_specific_or_latest_workspace_version[0]?.workspace_id))
            }
            if (res?.data?.get_specific_or_latest_workspace_version?.length > 0) {
              dispatch(
                setMajorVersion(
                  res?.data?.get_specific_or_latest_workspace_version[0]
                    ?.version_num
                )
              );
              dispatch(
                setWorkspaceId(
                  res?.data?.get_specific_or_latest_workspace_version[0]
                    ?.workspace_id
                )
              );
              setIsPublished(
                res?.data?.get_specific_or_latest_workspace_version[0]
                  ?.is_published
              );
              setCurrentWorkspace((prevItems) => {
                let newItems = { ...prevItems };
                res?.data?.get_specific_or_latest_workspace_version &&
                  res?.data?.get_specific_or_latest_workspace_version?.length >
                  0 &&
                  res?.data?.get_specific_or_latest_workspace_version[0]
                    ?.workspace_jsonb
                  ? (newItems = {
                    ...res?.data?.get_specific_or_latest_workspace_version[0],
                    workspaceId:
                      res?.data?.get_specific_or_latest_workspace_version[0]
                        .workspace_id,
                  })
                  : (newItems = {
                    ...initialWorkspaceState,
                    workspaceId:
                      res?.data?.get_specific_or_latest_workspace_version[0]
                        .workspace_id,
                  });
                dispatch(getInitialEdges(newItems?.workspace_jsonb?.edges));
                return newItems;
              });
            } else {
              dispatch(setWorkspaceId(res?.data?.get_specific_or_latest_workspace_version[0]?.workspace_id))
              if(currentProjectStatus && currentProjectStatus !== projectStatus.ARCHIVED) {
                dispatch(displayTemplates(false))
              };
            }
            if (res?.data?.allversions?.length === 0) {
              dispatch(setMajorVersion(1));
              dispatch(setAllVersions([{ version_num: '1', display_name: '1' }]));
            }
            else if (res?.data?.allversions?.length > 0) {
              dispatch(setAllVersions(res?.data?.allversions));
            }
            dispatch(setSelectedDropdownVersion(""));
            {
              res?.data?.get_specific_or_latest_workspace_version[0]?.version_num && res?.data?.get_specific_or_latest_workspace_version[0]?.version_num !== undefined
                ? Navigate(`/${ROUTECONTANT.WORKSPACE}/${urlProjectId}/${projectStage}/${studyShortName}/V${res?.data?.get_specific_or_latest_workspace_version[0]?.version_num}/${searchParams?.get(EXPAND) ? `?expand=${searchParams?.get(EXPAND)}` : ''}`)
                : Navigate(`/${ROUTECONTANT.WORKSPACE}/${urlProjectId}/${projectStage}/${studyShortName}/V${workSpaceSliceInfo.majorVersion}/${searchParams?.get(EXPAND) ? `?expand=${searchParams?.get(EXPAND)}` : ''}`)
            }
          });
    }
  }, [stage, studyId, studyFlag, studyShortName, workSpaceSliceInfo.majorVersion, isPublishClicked, workSpaceSliceInfo.overRideFlag, selectedStudies]);
  useEffect(() => {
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
  }, [urlProjectId])


  const createWorkSpace = () => {
    {
      urlProjectId && stage && studyId &&
        createStudyVersionWorkSpace({
          variables: {
              projectid: urlProjectId,
              stagename: stage.toUpperCase(),
              studyid: studyId,
              option_code: optionCode,
              workspaceid: optionCode === OPTIONCODES.empty ? null : currentWorkspaceId,
              templateid: selectedTemplateId
          }
        }).then(res => {
          let workspace = {};
          workspace.workspaceId = res.data.fn_create_new_study_version[0].workspace_id;
          dispatch(setMajorVersion(res.data.fn_create_new_study_version[0]?.version_num));
          dispatch(setWorkspaceId(res.data.fn_create_new_study_version[0].workspace_id));
          setCurrentWorkspace(workspace);
          dispatch(resetTemplates());
        }).catch(error => {
          dispatch(resetTemplates());
        });
    }
  }

  const handleStudyChange = (id) => {
    setStudyId(id);
    dispatch(updateSelectedStudyId(id));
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
    projectId, validProjectIDs, node, handleNodeSelection, handleStudyChange, handleStageChange, studyId, stage, selectedStudies, currentWorkspace, setCurrentWorkspace, projectloading, isPublished,
    isWorkSpaceSavedOrNot, setWorkSpaceState, studyFlag, setStudyFlag, searchParams, setSearchParams, currentProjectStatus, initialWorkspaceState, workspaceloading, setIsPublished
  };
};

export default useWorkspaceManagement;

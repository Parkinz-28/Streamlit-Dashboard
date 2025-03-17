import { useState, useRef, useCallback, useEffect } from "react";
import { useSelector, useDispatch, batch } from "react-redux";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useEdgesState, useNodesState} from "reactflow";
import { useLazyQuery, useMutation, useSubscription } from "@apollo/client";
import { useMsal } from "@azure/msal-react";
import TaskNode from "./components/workspaceNodes/taskNode/TaskNode";
import AggIntNodes from "./components/workspaceNodes/AggIntNodes/AggIntNodes";
import planeTextNode from "./components/workspaceNodes/planeTextNode/planeTextNode";
import { OPTIONCODES, projectStatus, taskNodeTypes, taskExecutionStatus } from "@core/enums";
import { CREATE_NEW_STUDY_VERSION } from "@core/services/dataService/workSpace/mutations";
import {
    SIMPLE_POPPER,
    SMALL,
    DROP_EFFECT,
    NODE_TEXT,
    NODE_TASK,
    PAN,
    MAX_TEXT_LIMIT,
    STUDY_MCP,
    AGGREGATOR,
    INTEGRATOR,
    TEXT_NODE_FONT_SIZE,
    NEXT_NODEID,
    EXPAND,
    ID,
    STATION_SELECTION,
    COPY_NODE,
    DEFAULT_STATION,
    MULTI_SELECTION,
    HISTORY,
    DELETE_MULTIPLE_TASK,
    SELECTED_VERSION,
    NO_STORAGE_VERSION,
    COPY_NODES,
    ACTIVE,
    CALCULATE,
    CONTEXT_CLICKED_FLAG,
    STRING,
    RECALCULATE,
} from "@core/constants";
import {
    setCanvasInstance,
    setSelectedDropdownVersion,
    setMajorVersion,
    setWorkspaceId,
    setAllVersions,
    setWorkspaceUpdatedAt,
    setWorkSpaceChangesDoneBy,
    setReleaseNotesAndOutputStatus,
    setUpdatePullClicked,
    setInvalidTaskDuplicateNodes,
    cleanupWorkspaceManagementState,
} from "@pages/workflowManagement/workspaceManagementSlice";
import ROUTECONSTANT from "@core/routeConstants";
import useSnackBarService from "@core/utilities/useSnackBarService";

import { GET_PROJECT_SELECTED_STUDIES, GET_PROJECT_NAME, GET_WORKSPACE_DETAIL, GET_ALL_PROJECT_ID }
    from "@core/services/dataService/workSpace/queries.js";
import { UPDATE_TIME_SUBSCRIPTION, CONTEXT_UPDATE_STATUS, GET_EDGES, TASK_UPGRADE_PROGRESS, GET_NODE_STATUS_ID, GET_DELETED_SOURCES_TASK } from "@core/services/dataService/workSpace/subscription";
import { displayTemplates, loadSelectedStudies, resetTemplates, updateSelectedStudyId, cancelTemplate } from "@components/predefinedTemplates/store/predefinedTemplatesSlice.js";
import { setSelectedNodeDetails, setWorkSpaceData, addingNodeToWorkspace, setInitialNodesData, updateIsPublished, setselectedNodeId, setArresterError, loadProjectDetails, setStationData, setOpenOutdatedContextPopup, controlPanelOpen, controlPanelClose, resetSelectedNode, setPossibleSources, initiateCalculation, resetCalculationTrigger, resetNodeStatusObject, setOutdatePopup, setIsTaskUpgradeInProgress, setBatchUpgradeProgress, setIsContextOutdated, updateNodeStatusObject, updateNodeMetaStatus, updateNodeDeletedSourcesMap, resetNodeDeletedSourcesMap, cleanupWorkspaceState, prepareWorkspaceForVersionChange } from "./components/store/workspaceSlice";

import { GET_USER_ROLE_PRIVILEGES } from "@core/services/dataService/role/queries";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { deleteNodeRequest } from "@core/services/dataService/pyUtilityService.helper";
import useConfirmationService from "@core/utilities/useConfirmationService";
import useAutoSave from "./useAutoSave";
import { removeAllSelection } from "./components/store/store.utils";
import CustomEdge from "./components/workspaceEdges/customEdge";
import useDataProcessing from "@customHooks/useDataProcessing";
import { GET_TASK_DETAILS } from "@core/services/dataService/workSpace/queries";
import useCalculate from "@customHooks/useCalculate";
import { formulaEvaluationWrapperRequest } from "@core/services/executionService/formulaEvaluationRequest";
import useReCalculate from "@customHooks/useReCalculate";
import useCanvasLocked from "@customHooks/useCanvasLocked";
import { requestAction } from "@core/utilities/blockableActions/blockableActionsService";

const nodeTypes = {
    text: planeTextNode,
    task: TaskNode,
    aggregator: AggIntNodes,
    integrator: AggIntNodes,
};

const edgeTypes = {
    customEdge: CustomEdge,
};
const useWorkSpaceCanvas = () => {
    const { instance } = useMsal();
    //mangement usestates start
    const { handlePanelResponseData } = useDataProcessing();
    const { displayAlertConfirmation } = useConfirmationService();
    const { urlProjectId, studyShortName, versionNumber } = useParams();
    const workSpaceSliceInfo = useSelector(
        (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
    );
    const { isCanvasLocked } = useCanvasLocked();
    const [selectedNode, setNode] = useState(null);
    const [multiSelectedNode,setMultiSelectedNode] = useState([])
    const currentProjectStatus = useSelector(store => store.workspaceStore.selectedProject);
    const [studyId, setStudyId] = useState(null);
    const [getWorkspaceData, { loading: workspaceloading }] = useMutation(GET_WORKSPACE_DETAIL, {fetchPolicy: 'no-cache', refetchQueries: [{query: GET_USER_ROLE_PRIVILEGES}]});
    const [getProjectStatus] = useLazyQuery(GET_PROJECT_NAME, { fetchPolicy: 'no-cache' })
    const [getAllProjectId, { data: projectId }] = useLazyQuery(GET_ALL_PROJECT_ID, { fetchPolicy: 'no-cache' });
    const [searchParams, setSearchParams] = useSearchParams();
    const [createStudyVersionWorkSpace] = useMutation(CREATE_NEW_STUDY_VERSION);
    const selectedTemplateId = useSelector((appStore) => appStore.predefinedTemplatesStore.selectedTemplateId);
    const sourceId = useSelector((appStore) => appStore.predefinedTemplatesStore.sourceStudyId);
    const optionCode = useSelector((appStore) => appStore.predefinedTemplatesStore.optionCode);
    const currentWorkspaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);
    const workSpaceId = useSelector(  (state) => state.workspaceStore.canvas.workSpace.workspaceId);
    const selectedWorkspaceID = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo?.selectedDropdownVersionWorkspace );
    const versionNotes =useSelector((appStore) => appStore.predefinedTemplatesStore.newVersionNotes);
    const [isPublished, setIsPublished] = useState(false);
    const isPublishClicked = workSpaceSliceInfo.isPublished;
    const isUpdatePullClicked = workSpaceSliceInfo.updatePullClicked;
    const [selectedStudies, setSelectedStudies] = useState();
    const [dropDownOpen,setDropDownOpen] = useState(false);
    const [dropDownOpenHeader,setDropDownOpenHeader] = useState(false);
    const { autoSaveDroppedNodeDetails, autoSaveRepositionNode, autoSaveCanvasTextNode, autoSaveCanvasStationTagging, autoSaveCopiedNodes, reloadOnApiFail } = useAutoSave();

    const [getSelectedStudiesLazy] = useLazyQuery(GET_PROJECT_SELECTED_STUDIES, { fetchPolicy: 'network-only' });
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
    //mangement usestates end

    const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
    const { onCalculate } = useCalculate();
    const reactFlowWrapper = useRef(null);
    const [nodes, setNodes, onNodesChange] = useNodesState(
        currentWorkspace.nodes
    );
    const [edges, setEdges, onEdgesChange] = useEdgesState(
        currentWorkspace.edges
    );
    const [reactFlowInstance, setReactFlowInstance] = useState(null);
    const [addText, setAddText] = useState(false);
    const [openDrawer, setOpenDrawer] = useState(false);
    const [nodeText, setNodeText] = useState("");
    const [textNodeId, setTextNodeId] = useState("");
    const [fontSize, setFontSize] = useState("");
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [openContext, setOpenContext] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [selection, setSelection] = useState(0);
    const [taskNodeText, setTaskNodeText] = useState("");
    const [taskNodeId, setTaskNodeId] = useState("");
    const [contextNode, setcontextNode] = useState();
    const [nextNodeId, setnextNodeId] = useState();
    const [showPaneContext, setShowPaneContext] = useState(false);
    const [copiedNodeDetails, setCopiedNodeDetails] = useState({});
    const [allSelectedNodes,setAllSelectedNodes] = useState([])
    const [singleNodeSelectionRubberband,setSingleNodeSelectionRubberband] = useState()
    const [initialPosition, setInitialPosition] = useState(null);
    const [multiNodePos, setMultiSelectPos] = useState(null);
    const [updatedAt, setUpdatedAt] = useState("");
    const [isOverride, setIsOverride] = useState(false);

    const Navigate = useNavigate();
    const openPopper = Boolean(anchorEl);
    const popperId = openPopper ? SIMPLE_POPPER : undefined;
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const isAggregatorPanelOpen = useSelector((store) => store.workSpaceSaveInfo.isAggregatorPanelOpen);
    const workSpaceUsedBy = useSelector((store) => store.workSpaceSaveInfo.workspaceUsedBy_UUID);
    const projectVisibility = useSelector((appStore) => appStore.predefinedTemplatesStore.selectedStudies);
    const openOutdatedContextPopup = useSelector((store) => store.workspaceStore.openOutdatedContextPopup);
    const isPanelOpen = useSelector(  (state) => state.workspaceStore.isPanelOpen);
    const shouldTriggerCalculation = useSelector((state) => state.workspaceStore.shouldTriggerCalculation);
    const nodeDetails = useSelector((state) => state?.workspaceStore?.canvas?.selectedNode?.nodeDetails)
    const additionalConfigurationDetails = useSelector((state) => state.workspaceStore?.canvas?.selectedNode?.nodeDetails?.data?.additional_configuration ?? {});
    const isTaskUpgradeInProgress = useSelector(store => store.workspaceStore.isTaskUpgradeInProgress);
    const { initiateRecalculation, preparingForRecalculation } = useReCalculate(updatedAt);
    const isNonCalculatableTask = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration?.isNonCalculatableTask ?? false);

    useSubscription(GET_DELETED_SOURCES_TASK,
        {
            variables: {
                workspace_id: currentWorkspace?.workspaceId || workSpaceSliceInfo.workSpaceId,
            },
            onData: (res) => {
                const deletedSources = res?.data?.data?.deleted_sources;
                dispatch(resetNodeDeletedSourcesMap());
                deletedSources?.forEach((source) => {
                    dispatch(updateNodeDeletedSourcesMap(source));
                });
            }
        }
    );

    useSubscription(
        GET_NODE_STATUS_ID,
        {
          variables: {
            workspace_id: currentWorkspace?.workspaceId || workSpaceSliceInfo.workSpaceId,
          },
          ignoreResults:true,
          onData: (res) => {
            const responseObject = res?.data?.data?.task_instance_execution;
            responseObject?.forEach((node) => {
              dispatch(
                updateNodeStatusObject({
                  id: node.task_instance_id,
                  status: node.latest_execution?.execution_status
                })
              );
              dispatch(
                updateNodeMetaStatus({
                  id: node.task_instance_id,
                  invalid: node.task_instance.invalid,
                  isRecalculationNeeded: node.task_instance.is_recalculation_needed
                })
              );
            });
          }
        }
      );

    useSubscription(
        UPDATE_TIME_SUBSCRIPTION,
        {
          variables: {
            workspace_id:
              currentWorkspace?.workspaceId || workSpaceSliceInfo.workSpaceId,
          },
          onData: (result) => {
              if(result?.data?.data?.workspace[0]?.updated_at !== updatedAt && result?.data?.data?.workspace[0]?.updated_by !== workSpaceUsedBy?.user_id){
                  dispatch(setWorkSpaceChangesDoneBy({...result?.data?.data?.workspace[0]?.updated_by_user , lastupdated_at: result?.data?.data?.workspace[0]?.workspace_updated_at?.updated_at} ));
                  dispatch(setOutdatePopup(true));
              }
              dispatch(setInvalidTaskDuplicateNodes(result?.data?.data?.workspace[0]?.invalid_task_nodes));
          }
        }
      );

    useSubscription(GET_EDGES, {
        variables: {
            workspace_id:
              currentWorkspace?.workspaceId || workSpaceSliceInfo.workSpaceId,
          },
          onData: (result) => {
            if(result && result?.data?.data?.workspace?.edges){
                const edges = result?.data?.data?.workspace?.edges;
                reactFlowInstance.setEdges(edges);
            }
          }
    });

    useSubscription(CONTEXT_UPDATE_STATUS,
        {
            variables: {
            workspaceId: workSpaceSliceInfo?.workSpaceId,
            },
            onData:(result) => {
                const isContextOutdated = result.data.data?.workspace[0]?.is_context_outdated;
                if(isContextOutdated) {
                    dispatch(setOpenOutdatedContextPopup(true));
                }
            }
        }
    );

    useSubscription(TASK_UPGRADE_PROGRESS, {
      variables: {
        workspaceId: workSpaceSliceInfo?.workSpaceId,
      },
      onData: (res) => {
        let progress = res.data.data.fn_batch_upgrade_progress[0].progress;
        const { cancelled, queued, success, total_count, in_progress, failed } = progress;
        
        if (queued > 0 || in_progress > 0) {
            dispatch(setIsTaskUpgradeInProgress(true));
            dispatch(setBatchUpgradeProgress(`${success ?? 0}/${total_count}`));
        }
        if (isTaskUpgradeInProgress) {
            if (cancelled > 0) {
                resetTaskUpgradeStatus();
                displayErrorSnackBar(t("SnackBar.NodeUpgradesCancelled"));
            } else if (failed && queued === null) {
                resetTaskUpgradeStatus();
                displaySuccessSnackBar(t("WorkSpace.NodeUpgradePartiallySuccessful"));
            } else if (success === total_count) {
                resetTaskUpgradeStatus();
                displaySuccessSnackBar(t("WorkSpace.NodeUpgradeSuccessfull"));
            }
        }
      },
    });
    const historyParamId = searchParams?.get(HISTORY);
    const expandParamLabel = searchParams?.get(EXPAND);
    const taskInstanceId = searchParams?.get(ID);

    function resetTaskUpgradeStatus(){
        dispatch(setBatchUpgradeProgress(""));
        dispatch(setIsTaskUpgradeInProgress(false));
        getWorkspaceDetailsApi();
    }

    const hideAndResetCPData = () => {
        setSearchParams({});
        dispatch(resetSelectedNode());
        dispatch(controlPanelClose());
        handleNodeSelection(null);
    }

    useEffect(() => {
        if (shouldTriggerCalculation && !isNonCalculatableTask) {
            onCalculate();
            dispatch(resetCalculationTrigger());
        }
    }, [shouldTriggerCalculation]);

    //management functions start
    useEffect(() => {
        if (optionCode !== null) {
            createWorkSpace();
        }
    }, [optionCode]);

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
            }).length === 0) {
                Navigate(`/${ROUTECONSTANT.NOTFOUND}`);
            };
        })
    }, [urlProjectId]);

    useEffect(() => {
        const id = []
        selectedStudies && selectedStudies?.project[0]?.selected_studies?.forEach((data) => {
            selectedStudies?.study?.forEach((studyData, index) => {
                if (studyShortName.toUpperCase() === studyData.short_name.toUpperCase()) {
                    id.push(studyData.study_id);
                }
            })
        });
        id.length ? setStudyId(id[0]) : setStudyId(selectedStudies?.project[0]?.selected_studies[0]);
        const studyId = id.length ? id[0] : selectedStudies?.project[0]?.selected_studies[0];
        dispatch(updateSelectedStudyId(studyId));
    }, [selectedStudies, currentWorkspace]);

    const expandWithNoSelectedNode = (data)=>{
        const sourceStudyId = data?.find((item) => taskInstanceId === item?.data?.id);
        if (sourceStudyId) {
            dispatch(setSelectedNodeDetails(sourceStudyId));
        };
    };

    const [getTaskData, {loading: preparingForCalculation}] = useLazyQuery(GET_TASK_DETAILS, {
        fetchPolicy: "no-cache",
    });

    const preparingForAnyCalculation = preparingForRecalculation || preparingForCalculation;

    const getWorkspaceDetailsApi = () => {
        let version = "";
        const sessionStorageVersion = sessionStorage.getItem(SELECTED_VERSION);
        if(isOverride || isUpdatePullClicked){
            version  = workSpaceSliceInfo?.majorVersion;
        }else if(workSpaceSliceInfo?.selectedDropDownVersion === "" && sessionStorageVersion !== NO_STORAGE_VERSION && sessionStorageVersion !== null){
            version = sessionStorageVersion;
        }else{
            version = workSpaceSliceInfo?.selectedDropDownVersion;
        }
        getWorkspaceData({
            variables: {
                projectid: urlProjectId,
                studyid: studyId,
                version: version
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
                    sessionStorage.setItem(SELECTED_VERSION, res?.data?.get_specific_or_latest_workspace_version[0]
                    ?.version_num);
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
                    dispatch(
                        setWorkspaceUpdatedAt(
                            res?.data?.get_specific_or_latest_workspace_version[0]?.updated_at
                        )
                    );
                    setUpdatedAt(res?.data?.get_specific_or_latest_workspace_version[0]?.updated_at);
                    dispatch(
                        updateIsPublished(
                            res?.data?.get_specific_or_latest_workspace_version[0]
                                ?.is_published
                        )
                    );
                    dispatch(setReleaseNotesAndOutputStatus({
                        release_notes: res?.data?.get_specific_or_latest_workspace_version[0]?.release_notes,
                        output_status: res?.data?.get_specific_or_latest_workspace_version[0]?.output_status
                    }))
                    dispatch(
                        setWorkSpaceData({
                            Nodes: res?.data?.get_specific_or_latest_workspace_version[0]?.workspace_jsonb?.nodes,
                            Edges: res?.data?.get_specific_or_latest_workspace_version[0]?.workspace_jsonb?.edges,
                            study_id: studyId,
                            viewport: res?.data?.get_specific_or_latest_workspace_version[0]?.workspace_jsonb?.viewport,
                            workspaceId: res?.data?.get_specific_or_latest_workspace_version[0]?.workspace_jsonb?.workspaceId,
                            nextNodeId: res?.data?.get_specific_or_latest_workspace_version[0]?.workspace_jsonb?.nextNodeId,
                        })
                    );
                    dispatch(setStationData(res?.data?.get_specific_or_latest_workspace_version[0]?.project?.project_stations))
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
                        return newItems;
                    });
                } else {
                    dispatch(setWorkspaceId(res?.data?.get_specific_or_latest_workspace_version[0]?.workspace_id))
                    if (currentProjectStatus?.projectStatus && currentProjectStatus?.projectStatus?.toUpperCase() !== projectStatus.Archived.toUpperCase()) {
                        dispatch(displayTemplates(false))
                    };
                }
                if (res?.data?.allversions?.length === 0) {
                    dispatch(
                      displayTemplates(
                        currentProjectStatus?.projectStatus === ACTIVE
                      )
                    );
                    dispatch(cancelTemplate(false));
                    dispatch(setMajorVersion(1));
                    dispatch(prepareWorkspaceForVersionChange());
                    dispatch(
                      setAllVersions([{ version_num: "1", display_name: "1" }])
                    );
                } else if (res?.data?.allversions?.length > 0) {
                  dispatch(setAllVersions(res?.data?.allversions));
                }
                dispatch(setSelectedDropdownVersion(""));
                {
                    let searchParamExpand = '';
                    if(expandParamLabel){
                        searchParamExpand = `expand=${expandParamLabel}&id=${taskInstanceId}`
                        if(nodeDetails?.id === undefined){
                            expandWithNoSelectedNode(res?.data?.get_specific_or_latest_workspace_version[0]?.workspace_jsonb?.nodes);
                        }
                    }
                    if(historyParamId){
                        const hasExistingParam = searchParamExpand === '' ? '' : `${searchParamExpand}&`
                        searchParamExpand = `${hasExistingParam}history=${historyParamId}`
                    }

                    res?.data?.get_specific_or_latest_workspace_version[0]?.version_num && res?.data?.get_specific_or_latest_workspace_version[0]?.version_num !== undefined
                        ? Navigate(`/${ROUTECONSTANT.WORKSPACE}/${urlProjectId}/${studyShortName}/V${res?.data?.get_specific_or_latest_workspace_version[0]?.version_num}/?${searchParamExpand}`)
                        : Navigate(`/${ROUTECONSTANT.WORKSPACE}/${urlProjectId}/${studyShortName}/V${workSpaceSliceInfo.majorVersion}/${searchParamExpand}`)
                }
                dispatch(setOutdatePopup(false));
                dispatch(setIsContextOutdated(res?.data?.get_specific_or_latest_workspace_version[0]?.is_context_outdated))
                if (isUpdatePullClicked) {
                    dispatch(setUpdatePullClicked(false));
                }
                dispatch(resetNodeStatusObject())
                res?.data?.get_specific_or_latest_workspace_version[0]?.workspace_jsonb?.nodes.forEach(node => {
                    dispatch(updateNodeStatusObject({ id: node.id, status: node?.data?.execution_status }));
                });
            });
    }

    const onDiscardChangesAndRefreshClick = () => {
        dispatch(setOutdatePopup(false));
        window.location.reload();
    };

    useEffect(() => {
        setIsOverride(isUpdatePullClicked)
        setCurrentWorkspace(initialWorkspaceState)
        if (urlProjectId && studyId) {
            getWorkspaceDetailsApi();
        }
    }, [studyId, studyShortName, workSpaceSliceInfo.majorVersion, isPublishClicked, workSpaceSliceInfo.overRideFlag, selectedStudies, isUpdatePullClicked, currentProjectStatus?.projectStatus]);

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
                   dispatch(
                    loadProjectDetails({
                      projectId: urlProjectId,
                      groupName: res?.data?.project[0]?.stage,
                      studyName: studyShortName,
                      projectName:res?.data?.project[0]?.project_name,
                      studies: res?.data?.study,
                      projectStatus: res?.data?.project[0]?.status,
                      shortName: res?.data?.project[0]?.short_name,
                      visibility: projectVisibility?.project?.map(item => item?.visibility).join(''),
                      projectStage: res?.data?.project[0]?.project_stage
                    })
                  );
                }
            }).catch(error => {

            });
    }, [urlProjectId, selectedStudies]);

    const createWorkSpace = () => {
        {
            urlProjectId && studyId &&
                createStudyVersionWorkSpace({
                    variables: {
                        projectid: urlProjectId,
                        studyid: studyId,
                        option_code: optionCode,
                        workspaceid: optionCode === OPTIONCODES.empty ? null : selectedWorkspaceID ? selectedWorkspaceID : workSpaceId,
                        templateid: selectedTemplateId,
                        sourcestudyid: sourceId,
                        version_notes : versionNotes
                    }
                }).then(res => {
                    let workspace = {};
                    workspace.workspaceId = res.data.fn_create_new_study_version[0].workspace_id;
                    sessionStorage.setItem(SELECTED_VERSION, res.data.fn_create_new_study_version[0]?.version_num);
                      dispatch(
                        setMajorVersion(
                          res.data.fn_create_new_study_version[0]?.version_num
                        )
                      );
                      dispatch(
                        setWorkspaceId(
                          res.data.fn_create_new_study_version[0].workspace_id
                        )
                      );
                      setCurrentWorkspace(workspace);
                      dispatch(resetTemplates());
                      dispatch(prepareWorkspaceForVersionChange());
                }).catch(error => {
                    dispatch(resetTemplates());
                });
        }
    }

    //props.nodeSelection
    const handleNodeSelection = (newNode) => {
        dispatch(setWorkSpaceData({ Nodes: reactFlowInstance?.getNodes() }))
        setNode(newNode);
    }
    //management functions end

    const validProjectIDs = projectId?.project?.map(e => (e?.project_id?.toString()));
    useEffect(() => {
        if (projectId && !validProjectIDs?.includes(urlProjectId)) {
            Navigate(`/${ROUTECONSTANT.NOTFOUND}`);
        }
    }, [projectId, urlProjectId]);

    useEffect(() => {
        if (selectedStudies !== undefined) {
            const study = selectedStudies?.study.find(
                (e) => studyShortName.toUpperCase() === e.short_name.toUpperCase()
            );

            const isValidStudy =
                selectedStudies?.project[0]?.selected_studies?.includes(
                    study?.study_id
                );
            if (!isValidStudy) {
                Navigate(`/${ROUTECONSTANT.NOTFOUND}`);
            }
        }
    }, [
        selectedStudies,
        studyShortName
    ]);


    useEffect(() => {
        if (reactFlowInstance && currentWorkspace.workspace_jsonb) {
            const allTaskNodes = JSON.parse(
                JSON.stringify({ ...currentWorkspace.workspace_jsonb })
            );

            batch(() => {
                dispatch(setCanvasInstance(reactFlowInstance));
                dispatch(setInitialNodesData(currentWorkspace?.workspace_jsonb?.nodes))
            });

            setnextNodeId(allTaskNodes.nextNodeId);

            const addCustom = allTaskNodes?.nodes?.map((element) => ({
                ...element,
                data: {
                    ...element.data,
                    textNodeHandler,
                    reactFlowInstance,
                    setTaskNodeText,
                    setTaskNodeId,
                    isProjectArchived: isCanvasLocked,
                    isPublished: isPublished,
                    setOpenContext,
                    setAnchorEl,
                },
            }));
            const newWorkSpaceObj = {
                edges: allTaskNodes.edges,
                nodes: addCustom,
                project_id: allTaskNodes.project_id,
                stageName: allTaskNodes.stageName,
                study_id: allTaskNodes.study_id,
                viewport: allTaskNodes.viewport,
                workspaceId: allTaskNodes.workspaceId,
                nextNodeId: allTaskNodes.nextNodeId,
            };
            onRestore(newWorkSpaceObj);
        }

        if (!taskInstanceId) {
            dispatch(controlPanelClose());
        }

    }, [currentWorkspace.workspace_jsonb, reactFlowInstance ]);

    useEffect(() => {
        let selectedNodeData =
            reactFlowInstance
                ?.getNodes()
                ?.find(
                    (e) =>
                    parseInt(e?.data?.id) ===
                    parseInt(taskInstanceId)
                ) ||
            currentWorkspace?.workspace_jsonb?.nodes?.find(
                (e) => parseInt(e?.data?.id) === parseInt(taskInstanceId)
            );

        if (
            selectedNodeData === undefined &&
            currentWorkspace?.workspace_jsonb?.nodes?.length > 0 &&
            taskInstanceId
        ) {
            hideAndResetCPData()
        }
        if (
            selectedNodeData != undefined &&
            (currentWorkspace?.workspace_jsonb?.nodes?.length > 0 || reactFlowInstance?.getNodes()?.length > 0)
        ) {
            if(taskInstanceId){
                handleOpenPanel();
                reactFlowInstance?.setViewport({
                    x: -selectedNodeData.position.x + window.innerWidth / 2,
                    y: -selectedNodeData.position.y + window.innerHeight / 5,
                    zoom: 1,
                });
            }
            dispatch(setSelectedNodeDetails(selectedNodeData));
            handleNodeSelection(selectedNodeData);
        }
    }, [
        currentWorkspace, reactFlowInstance,
        taskInstanceId
    ]);
    
    useEffect(() => {
        if (textNodeId) {
            setNodes((nds) =>
                nds.map((node) => {
                    if (node.id !== textNodeId) {
                        return node;
                    }

                    return {
                        ...node,
                        data: {
                            textValue: nodeText,
                            textNodeHandler,
                            reactFlowInstance,
                            fontSize,
                            setOpenContext
                        },
                    };
                })
            );
        }
    }, [nodeText, textNodeId, fontSize, setNodes]);
    

    //useEffect for TASK nodes when task nodes text or id changes
    useEffect(() => {
        if (taskNodeId) {
            setNodes((nds) =>
                nds.map((node) => {
                    if (node.id !== taskNodeId) {
                        return node;
                    }
                    return {
                        ...node,
                        data: {
                            ...node.data,
                            label: taskNodeText?.trim(),
                            workspaceId: currentWorkspace.workspaceId,
                            setTaskNodeText,
                            copiedFrom: node?.data?.copiedFrom,
                            setOpenContext,
                        },
                    };
                })
            );
        }
    }, [taskNodeId, taskNodeText, setNodes]);

    // TO register focus on canvas
    useEffect(() => {
        if(versionNumber){
            sessionStorage.setItem(SELECTED_VERSION, versionNumber.replace('V',""))
        }else{
            sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION);
        }
    }, []);
    
  
    const onPaneClick = useCallback((event) => {
      removeAllSelection();

      requestAction(() => {
        event.preventDefault();

        hideAndResetCPData();
        let nodeId = nextNodeId?.toString();

        // check if the dropped element is valid
        let fontSize = SMALL
        let textValue = ""
        const position = reactFlowInstance.screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
        });

        if (addText) {
            const newNode = {
                id: nodeId,
                type: taskNodeTypes.text,
                position,
                width: 300,
                height: 28,
                data: {
                    textValue: "",
                    textNodeHandler,
                    reactFlowInstance,
                    fontSize: SMALL,
                    setFontSize
                },
            };
            reactFlowInstance.addNodes(newNode);
            dispatch(addingNodeToWorkspace(newNode));
            setNodeText("");
            setFontSize("");
            setnextNodeId(nextNodeId + 1);
            setAddText(false);
            autoSaveCanvasTextNode(nodeId, position?.x , position?.y,textValue,fontSize);
        }
        setTextNodeId(nodeId);
      })
    }, [nextNodeId, addText]);

    const handleOpenDrawer = () => {
        requestAction(() => {
            setOpenDrawer(true);
            hideAndResetCPData();
        });
    };

    const openControlPanelClick = useCallback((event, node) => {
        removeAllSelection();
        requestAction(() => {
            sessionStorage.removeItem(CONTEXT_CLICKED_FLAG);
            if(node.id !== nodeDetails?.id){
                dispatch(resetSelectedNode());
            }
            dispatch(setSelectedNodeDetails(node));
            dispatch(setArresterError(false));

            if (node.type !== taskNodeTypes.text && node.type !== taskNodeTypes.aggregator) {
                setSearchParams({ expand: node?.data?.label.toLowerCase(), id: node?.data?.id });
                handleNodeSelection(node);
                setOpenDrawer(false);
            }

            if (node?.type === taskNodeTypes?.text) {
                event.preventDefault();
                event.stopPropagation();
                dispatch(controlPanelClose());
                return;
            }

            if (node?.type === taskNodeTypes?.aggregator) {
                handleOpenPanel();
                setSearchParams({ expand: node?.data?.label.toLowerCase(), id: node?.data?.id });
                handleNodeSelection(node);
                setOpenDrawer(false);
                return;
            }

            if (node?.type === taskNodeTypes?.integrator) {
                event.preventDefault();
                event.stopPropagation();
                setOpenDrawer(false);
                return;
            }

            event.preventDefault();
        });
    }, [taskInstanceId, nodes]);

    const proOptions = {
        hideAttribution: true,
    };

    const onNodeDragStart = useCallback((event, node) => {
        setInitialPosition({x: node?.position?.x, y: node?.position?.y});
    }, [reactFlowInstance]);

    const onNodeDragStop = useCallback((event, node) => {
        if(!initialPosition) return;

        const {x, y} = node.position || {};
        const dragThreshold = 5;
        const distance = Math.sqrt(Math.pow(x - initialPosition.x, 2) + Math.pow(y - initialPosition.y, 2));
        if(distance > dragThreshold) {
            const payload = [{node_id: node?.id, x: node?.position?.x, y: node?.position?.y}]
            autoSaveRepositionNode(payload);
        }

        setInitialPosition(null);
    }, [reactFlowInstance, initialPosition]);

    const  onSelectionDragStart = useCallback((e, node) => {
        setMultiSelectPos({x: node[0]?.position?.x, y: node[0]?.position?.y});
    }, [reactFlowInstance]);

   const onSelectionDragStop = useCallback((e, node) => {
    let payload = [];
    if(!multiNodePos) return;
    const {x, y} = node[0].position || {};
    const dragThreshold = 5;
    const distance = Math.sqrt(Math.pow(x - multiNodePos.x, 2) + Math.pow(y - multiNodePos.y, 2));
    if(distance > dragThreshold) {
         node.map(i =>{
            payload.push({node_id: i.id, x: i?.position?.x, y: i.position?.y})
         })
        autoSaveRepositionNode(payload);
    }
    setMultiSelectPos(null);
   }, [reactFlowInstance, multiNodePos])

    const onDragOver = useCallback((event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = DROP_EFFECT;
    }, []);


    const onNodeDrag = useCallback((event) => {
        requestAction(() => {
            event.preventDefault();
            setOpenContext(false);
            setAnchorEl(null);
        });
    }, [workSpaceSliceInfo.isControlPanelChangesSaved, reactFlowInstance]);

    const onDrop = (event) => {
        event.preventDefault();
        //This on drop function is being invoked whenever any HTML element is dropped on the canvas, but we only care about react flow items being dropped here
        if (!event?.dataTransfer?.getData("application/reactflow")) {
          return;
        }
        let counter = 0;
        let newNode = {};
        let nodeLabelNumber = [];
        let allNodesLabelNumber = [];
        let lastNumber = 0;
        const dragData = JSON.parse(event.dataTransfer.getData("application/reactflow"));
        const isNotVaildStudy = dragData?.study_id && dragData.study_id !== studyId;

         // Check if the drag operation originated from a in different window in different Study
         // Check  the drag && drop operation if studies is plublished  in different windows
         if (isNotVaildStudy || isCanvasLocked) {
           return; // Prevent drop if the study are different in different window and published studies
         }


        //This function for getting the last number of the label and push it into the array
        const getNumberFromLabel = (label, array) => {
            lastNumber = label.match(/[1-9][0-9]*/);
            if (lastNumber !== null) {
                array.push(parseInt(lastNumber[0]));
            }
        };

        setnextNodeId(nextNodeId + 1);
        let nodeId = nextNodeId?.toString();

        const data = JSON.parse(
            event.dataTransfer.getData("application/reactflow")
        );

        const position = reactFlowInstance.screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
        });

        nodes.forEach((nodeData) => {
            //here all task nodes last labels number will be pushed into the allNodesLabelNumber array
            if (nodeData.type === taskNodeTypes.task) {
              getNumberFromLabel(nodeData.data.label, allNodesLabelNumber);
              let newNodeLabel =  `${data?.task_name} ${counter === 0 ? "" : counter}`.trim()
              if(nodeData.data.label.toLowerCase() === newNodeLabel.toLowerCase() && nodeData.data.taskName !== data?.task_name ){
                counter = counter + 1
              }
            }
            //if dragged node type is already in the canvas this statement assign a counter value of the specifc type node and +1 for the new dragged node
            if (nodeData.data.taskName === data.task_name) {
              if (
                nodeData.data?.taskNodeText?.trim() === undefined ||
                nodeData.data?.taskNodeText?.trim() !== undefined
              ) {
                counter = counter + 1;
                //here specific dragged task node last labels number will be pushed into the nodeLabelNumber array, it will create array of numbers for specific type task node
                if (nodeData.type === taskNodeTypes.task) {
                  getNumberFromLabel(nodeData.data.label, nodeLabelNumber);
                }
              }
            }
            if (
              nodeData.data?.taskNodeText?.trim() === data.task_name &&
              nodeData.data?.taskNodeText?.trim() !== data.task_name
            ) {
              counter = counter + 1;
              if (nodeData.type === taskNodeTypes.task) {
                getNumberFromLabel(nodeData.data.label, nodeLabelNumber);
              }
            }
          });

          let maxValOFNode = Math.max.apply(Math, nodeLabelNumber); // getting max value for the specifc node type
          let maxValOfAllNodes = Math.max.apply(Math, allNodesLabelNumber); // getting max value for the all node types

          nodes.forEach((nodeData) => {
            //here i am comparing if the new label is not already present in the canvas and check if there task name are same
            if (nodeData.type === taskNodeTypes.task &&
              nodeData?.data?.label?.toLowerCase() === `${data?.task_name} ${counter}`.toLowerCase() &&
              nodeData.data.taskName === data?.task_name
            ) {
              counter = maxValOFNode + 1;
            }
          });

          nodes.forEach((nodeData) => {
            //here i am comparing if the new label is not already present in the canvas and check if there task name are not same
            // this condition is because if someone try to change the label of AC cable tp MCT or any other node label, label can be same but task name will be different so it will take the
            //max value for all nodes and +1 if already exists
            if (nodeData.type === taskNodeTypes.task &&
              nodeData.data?.label?.toLowerCase() === `${data?.task_name} ${counter}`.toLowerCase() &&
              nodeData.data.taskName !== data?.task_name
            ) {
              counter = maxValOfAllNodes + 1;
            }
          });

        newNode = {
            id: nodeId,
            type:
                data?.task_type === INTEGRATOR[1]
                    ? taskNodeTypes.integrator
                    : data?.task_type === AGGREGATOR[1]
                        ? taskNodeTypes.aggregator
                        : taskNodeTypes.task,
            position,
            width: 60,
            height: 60,
            data: {
                label: `${data?.task_name} ${counter === 0 ? "" : counter}`.trim(),
                id: nodeId,
                taskId: data?.task_id,
                taskName: data?.task_name,
                additional_configuration: data?.additional_configuration,
                station:DEFAULT_STATION,
                default_status: data?.default_status
            },
        };

            reactFlowInstance.addNodes(newNode);
            dispatch(addingNodeToWorkspace(newNode));
            autoSaveDroppedNodeDetails(nodeId, newNode);
    };

    const onRestore = (flow) => {
        const restoreFlow = async () => {
            if (flow) {
                const {
                    x = 0,
                    y = 0,
                    zoom = 1,
                } = flow.viewport ? flow.viewport : { x: 0, y: 0, zoom: 1 };
                setNodes(flow.nodes || []);
                setEdges(flow.edges || []);
                reactFlowInstance.setViewport({ x, y, zoom });
            }
        };
        restoreFlow();
    };

    /**
     * Handling the bottom drawer for show zoom in out control in UI
     */
    const handleOpenPanel = () => {
        dispatch(controlPanelOpen());
    };

    /*
     *This function is created to set the position of the context menu and to set the openContext to true.
     */
    const setPositionAndOpenContextMenu = (e, node) => {
        setPosition({ x: e.clientX, y: e.clientY });
        setOpenContext(true);
        setTaskNodeId(node.id);
        setTaskNodeText(node.data.label);
    };

    //on opening context menu previous states will be saved to the state

    const contextHandler = (e, node) => {
        if (node.type === taskNodeTypes.aggregator){
            setOpenContext(false)
        }

        requestAction(() => {
            setcontextNode(node);
            setDropDownOpen(true)
            setDropDownOpenHeader(false)
            setSingleNodeSelectionRubberband([])
            dispatch(setselectedNodeId(node.id));
            setAllSelectedNodes([])
            setAnchorEl(null);
            hideAndResetCPData();

            if (node.type === NODE_TEXT) {
                e.preventDefault();
                setPosition({ x: e.clientX, y: e.clientY });
                setOpenContext(true);
                setAnchorEl(null);
                setTextNodeId(node.id);
                setFontSize(node.data.fontSize);
                setNodeText(node.data.textValue);
                setPosition({ x: e.clientX, y: e.clientY });
                dispatch(setSelectedNodeDetails({}));
            }

            if (node.type === NODE_TASK) {
                dispatch(setSelectedNodeDetails(node));
                setPositionAndOpenContextMenu(e, node);
            }
        });
    };

    //pan context or canvas context menu
    const paneContextHandler = (e) => {
        if (showPaneContext &&  Object?.keys(copiedNodeDetails)?.length > 0) {
            e.preventDefault();
            setDropDownOpen(true)
            setPosition({ x: e.clientX, y: e.clientY });
            setcontextNode({ type: PAN });
            setOpenContext(true);
            setAnchorEl(null);
        }
    };
    //Copy a task node from the context menu
    const copyNode = (nodesToCopy) => {
    const cursorPosition = reactFlowInstance.screenToFlowPosition({
        x: position.x,
        y: position.y,
    });

    // Find the top-left corner of the selected group of nodes
    const minX = Math.min(...nodesToCopy.map(node => node.position.x));
    const minY = Math.min(...nodesToCopy.map(node => node.position.y));

    let allNodesLabel = [];
    let existingLabels = new Set();
    let allCopiedNodes = [];
    let uniqueNodeId = nextNodeId;

    // Helper function to extract the last number from a label
    const getLastNumberFromLabel = (label, array) => {
        const numberMatches = label?.match(/[0-9]+/g);// NOSONAR
        if (numberMatches) {
            array?.push(parseInt(numberMatches[numberMatches?.length - 1], 10));
        }
    };

    // Helper function to generate a unique node ID
    const getUniqueNodeId = (existingNodes) => {
        const existingNodeIds = new Set(existingNodes?.map(node => parseInt(node.id, 10)));
        while (existingNodeIds.has(uniqueNodeId)) {
            uniqueNodeId += 1;
        }
        return uniqueNodeId;
    };

    // Collect all existing labels
    nodes.forEach(nodeData => {
        if (nodeData?.type === taskNodeTypes?.task) {
            getLastNumberFromLabel(nodeData?.data?.label, allNodesLabel);
            existingLabels.add(nodeData?.data?.label);
        }
    });

    nodesToCopy?.forEach(copiedNode => {
        const nodeId = getUniqueNodeId(nodes).toString();
        const nodePosition = {
            x: cursorPosition.x + (copiedNode?.position?.x - minX),
            y: cursorPosition.y + (copiedNode?.position?.y - minY),
        };

        // Get the copied node's label, number matches, and label without the number
        const copiedNodeLabel = copiedNode?.data?.label?.trim();
        let labelWithoutNumber = copiedNodeLabel;
        const numberMatches = copiedNodeLabel?.match(/\d+$/);/// NOSONAR
        let lastNumber = null;

        if (numberMatches) {
            lastNumber = numberMatches[0];
            labelWithoutNumber = copiedNodeLabel?.slice(0, copiedNodeLabel?.lastIndexOf(lastNumber)).trim();
        }

        // Find the maximum value of numbers for the copied node's taskName
        let maxLabelNumber = 0;
        const taskLabelNumbers = [];
        nodes.forEach(nodeData => {
            if (nodeData?.data?.taskName === copiedNode?.data?.taskName) {
                const nodeLabel = nodeData?.data?.label;
                const labelPrefix = copiedNodeLabel?.split(/\d/)[0].trim();
                if (nodeLabel?.startsWith(labelPrefix)) {
                    getLastNumberFromLabel(nodeLabel, taskLabelNumbers);
                }
            }
        });

        if (taskLabelNumbers?.length > 0) {
            maxLabelNumber = Math.max(...taskLabelNumbers);
        } else if (lastNumber !== null) {
            maxLabelNumber = parseInt(lastNumber, 10);
        }

        // Create the new label by incrementing the number
        let newNodeLabel = `${labelWithoutNumber} ${maxLabelNumber + 1}`;

        // Ensure no duplicate labels
        while (existingLabels.has(newNodeLabel)) {
            maxLabelNumber += 1;
            newNodeLabel = `${labelWithoutNumber} ${maxLabelNumber}`;
        }

        existingLabels.add(newNodeLabel);

        // Destructure only the necessary data fields
        const {
            taskId, taskName,  workspaceId,
            default_status,  current_status, station ,additional_configuration
        } = copiedNode.data;

        const newNode = {
            id: nodeId,
            type: taskNodeTypes.task,
            position: nodePosition,
            width: 60,
            height: 60,
            selected: false,
            data: {
                id: nodeId,
                label: newNodeLabel?.replace(/\s+/g, ' ').trim(),
                taskId,
                taskName,
                additional_configuration,
                workspaceId,
                copiedFrom:copiedNode.id,
                default_status,
                current_status: (current_status === taskExecutionStatus.Uninitialized || !current_status)
                    ? current_status
                    : taskExecutionStatus.New,
                station,
            },
        };

        allCopiedNodes.push(newNode);
        uniqueNodeId = Math.max(uniqueNodeId, parseInt(nodeId, 10) + 1);
    });

    setShowPaneContext(false);
    autoSaveCopiedNodes(allCopiedNodes);
    setnextNodeId(uniqueNodeId);
    reactFlowInstance.addNodes(allCopiedNodes);
    dispatch(addingNodeToWorkspace(allCopiedNodes));
    setMultiSelectedNode([]);
};
    //Copy a text node from the context menu
    const copyTextNode = (event) => {
        let nodeId = nextNodeId?.toString();
        const position = reactFlowInstance.screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
        });
        setFontSize(copiedNodeDetails.data.fontSize);
        const newNode = {
            id: nodeId,
            type: taskNodeTypes.text,
            position,
            width: 300,
            height: 28,
            data: {
                textValue: copiedNodeDetails.data.textValue,
                textNodeHandler,
                reactFlowInstance,
                fontSize: copiedNodeDetails.data.fontSize,
                setFontSize
            },
        };

            reactFlowInstance.addNodes(newNode);
            dispatch(addingNodeToWorkspace(newNode));
            setnextNodeId(nextNodeId + 1);
            setAddText(false);
            setTextNodeId(nodeId);
            setShowPaneContext(false);
            autoSaveCanvasTextNode(nodeId, position?.x , position?.y, copiedNodeDetails.data.textValue, copiedNodeDetails.data.fontSize);
    };


    let checkSourceNodeIsPresent = () => {
        const getAlledges = reactFlowInstance?.getEdges()
        let matchedIDs = new Set();
        allSelectedNodes.forEach(num => {

            let sResults = getAlledges?.filter(obj => obj?.source === num && !allSelectedNodes.includes(obj?.target));
            sResults?.forEach(result => matchedIDs?.add(result?.id));

        });
        return matchedIDs
    }


    //for deleting text and task nodes
    const deleteNodes = (nodeID) => {
        const deleteNodeFromCanvas = (nodeID, multidelete) => {
            if (multidelete) {
                let newNodesData = reactFlowInstance?.getNodes()?.filter(item => !allSelectedNodes.includes(item.id));
                reactFlowInstance?.setNodes(newNodesData)
            } else {
                const removingDeletedNode = reactFlowInstance?.getNodes()?.filter((el) => el.id !== nodeID)
                reactFlowInstance.setNodes(removingDeletedNode);
            }
        }

        //DELETE TEXT NODE
        if (contextNode?.type === NODE_TEXT) {
            let textNodeId = [contextNode?.id]
            deleteNodeFromCanvas(nodeID)
            let isTextNode = true
            deleteDependentNode(textNodeId, isTextNode)
        }

        //MULTIPLE NODES AND EDGES TO BE DELETED
        else if (Array.isArray(nodeID)) {
            let multidelete = true
            deleteNodeFromCanvas(nodeID, multidelete)
            dispatch(controlPanelClose());
            let idConvertArray = [nodeID]
            deleteDependentNode(idConvertArray);
        }
        //SINGLE NODE AND ITS REALTED TARGET AND SOURCE EDGES

           else if (contextNode?.type !== NODE_TEXT) {
                let idConvertArray = [nodeID]
                deleteDependentNode(idConvertArray);
                deleteNodeFromCanvas(nodeID)
            }

            setOpenContext(false);
            setAnchorEl(false);
            hideAndResetCPData();
            setMultiSelectedNode([]);

            reactFlowWrapper.current.focus();
    };

    const getTaskDetails = () => {
      getTaskData({
        variables: {
          workspace_id: currentWorkspaceId,
          task_instance_id: nodeDetails?.id,
          task_id: nodeDetails?.data?.taskId,
        },
      })
        .then(async (res) => {
          await handlePanelResponseData(res?.data, null);
          dispatch(setPossibleSources(res?.data?.possible_sources));
          dispatch(initiateCalculation({ aliasError: false, triggerCalculate: true, setSearchParams: setSearchParams }));
        })
        .catch((err) => {});
    };

    const getTaskDetailsInOut = async () => {
      dispatch(resetSelectedNode());
      if (additionalConfigurationDetails?.isFormulasRequired) {
        await getToken(instance, utilityServiceApiRequest).then((data) => {
          const token = data?.accessToken;
          const payload = {
            workspaceId: parseInt(currentWorkspaceId),
            taskInstanceId: parseInt(nodeDetails?.id),
          };
          const res = formulaEvaluationWrapperRequest(token, payload);
          res.then(() => {
            getTaskDetails();
          });
        });
      } else {
        getTaskDetails();
      }
    };

    const handleDropdownClick = (event, item) => {
        if (item.id === CALCULATE) {
            getTaskDetailsInOut();
            setAnchorEl(null);
            setOpenContext(false);
        }
        if (item.id === RECALCULATE) {
            initiateRecalculation()
            setAnchorEl(null);
            setOpenContext(false);
        }
        if (item.id === 2) {
            setAnchorEl(anchorEl ? null : event.currentTarget);
        }
        //for deleting text nodes
        if (item.id === 3) {
            deleteNodes(textNodeId);
            setShowPaneContext(false);
        }
        //for deleteing task nodes
        if (item.id === 6) {
            const getAllEdges = reactFlowInstance?.getEdges();
            const sourceEdgeID = `s${taskNodeId}`;

            const foundEdges = getAllEdges.filter(
                (data) =>
                    data?.id !== undefined &&
                    `s${data?.id?.match(/\d+$/)}` === sourceEdgeID  // NOSONAR
            );

            const alertOptions = {
                submitButtonText: "Global.Delete",
                onSubmitCallBackFn: () => {
                    deletNodeConfirmation();
                    setOpenContext(false);
                    setAnchorEl(false);
                }
            };

            if (foundEdges.length > 0) {
                displayAlertConfirmation({
                    ...alertOptions,
                    titleId: "WorkSpace.deleteDependentNodeTitle",
                    message: "WorkSpace.deleteDependentNodeMessage",
                });
            } else {
                displayAlertConfirmation({
                    ...alertOptions,
                    titleId: "WorkSpace.DeleteNodeTitle",
                    message: "WorkSpace.DeleteNodeWarning",
                });
            }
            reactFlowWrapper.current.focus();
        }

        //copying the text node and task node
        if (item.id === 1 || item.id === COPY_NODE) {
            setCopiedNodeDetails(contextNode);
            setShowPaneContext(true);
            setOpenContext(false);
            setAnchorEl(false);
        }
        //on clicking paste the node and pan context will disable
        if (item.id === 7) {
            if (copiedNodeDetails.type === NODE_TEXT) {
                copyTextNode(event);
            } else {
                copyNode(
                    copiedNodeDetails?.length > 1 || multiSelectedNode?.length === 1
                        ? copiedNodeDetails
                        : [copiedNodeDetails]
                );
            }
            setOpenContext(false);
            setAnchorEl(false);
        }
        if (item.id === STATION_SELECTION || item.id === MULTI_SELECTION) {
            setAnchorEl(anchorEl ? null : event.currentTarget);
        }
        if (item.id === DELETE_MULTIPLE_TASK) {
            const isSourceNodePresent = checkSourceNodeIsPresent();
            const alertOptions = {
                onSubmitCallBackFn: () => {
                    deletNodeConfirmation();
                    setOpenContext(false);
                    setAnchorEl(false);
                }
            };
            if (isSourceNodePresent.size >= 1) {
                // Source node present with dependency
                displayAlertConfirmation({
                    ...alertOptions,
                    titleId: "WorkSpace.multiDeleteTitle",
                    submitButtonText: "Global.Delete",
                    message: "WorkSpace.multiDeleteteMessage",
                });
            } else {
                // No source node detected, no dependency
                displayAlertConfirmation({
                    ...alertOptions,
                    titleId: "WorkSpace.multiDeleteNoEdgesTitle",
                    submitButtonText: "Global.Delete",
                    message: "WorkSpace.multiDeleteNoEdgesMessage",
                });
            }
        }
        if(item.id === COPY_NODES){
            setCopiedNodeDetails(multiSelectedNode);
            setShowPaneContext(true);
            setOpenContext(false);
            setAnchorEl(false);
        }else return
    };

    //confirmation ok popup for deleting node
    const deletNodeConfirmation = () => {
        //if single node is selected to be deleted through multi select
        if (allSelectedNodes.length === 1) {
            deleteNodes(allSelectedNodes[0]);
            setShowPaneContext(false);
        }
        //deleting multiple selecting nodes
        else if (allSelectedNodes.length > 1) {
            deleteNodes(allSelectedNodes);
            setShowPaneContext(false);
        }
        //deleting the node by context not multiselecting
        else if (contextNode && contextNode?.id && allSelectedNodes.length == 0) {
            deleteNodes(contextNode?.id);
            setShowPaneContext(false);
        }
        setAllSelectedNodes([])
    };

    //to detect movement in the pan or canvas
    const onPanMovement = useCallback(() => {
        setOpenContext(false);
        setAnchorEl(null);
        setAddText(false)
    }, []);

    //on double clicking the task and text node will able to edit the lable
    const openTextNode = useCallback((event, node) => {
        event.preventDefault();
        event.stopPropagation();
        if (node.type === taskNodeTypes.text) {
            event.preventDefault();
            event.stopPropagation();
            const nodeId = node.id;
            setTextNodeId(nodeId);
            setNodeText(node.data.textValue);
            setFontSize(node.data.fontSize);
        }
        if (node.type === taskNodeTypes.task) {
            event.preventDefault();
            event.stopPropagation();
            setTaskNodeId(node.id);
            setTaskNodeText(node.data.label);
        } else return;
    }, []);
    //taks node text handler function
    const textNodeHandler = (e, data) => {
        if (
            !isCanvasLocked &&
            !(isPublished && studyShortName === STUDY_MCP)
        ) {
            let val = e.target.value.length;
            if (val < MAX_TEXT_LIMIT) {
                setNodeText(e.target.value.trim());
            }
        }
    };

    function useCloseIfOutsideWindow(ref) {
        useEffect(() => {
            function handleClickOutside(event) {
                if (!ref?.current) return;

                const NodeType = contextNode?.type !== NODE_TEXT;
                if (
                    ref.current &&
                    !ref.current.contains(event.target) &&
                    addText === true
                ) {
                    setAddText(false);
                }
                if (ref.current && !ref.current.contains(event.target) && !NodeType) {
                    let className = typeof event?.target?.className === STRING ? event.target.className.split(" ") : [];
                    let filteredClasses = className.filter((data) => data === TEXT_NODE_FONT_SIZE);

                    if (filteredClasses.length === 0) {
                        setAnchorEl(false);
                    }
                }
            }
            document.addEventListener("mousedown", handleClickOutside);
            return () => {
                document.removeEventListener("mousedown", handleClickOutside);
            };
        }, [ref, addText, contextNode, setAddText, setAnchorEl]);
    }

    const deleteDependentNode = (nodeId,isTextNode) => {
        let nodeIdArrayToString = nodeId.join(',');
        const payload = {
            workspaceid: currentWorkspaceId,
            nodeids: nodeIdArrayToString,
            userid: ""
        }
        getToken(instance, utilityServiceApiRequest).then((data) => {
            const token = data?.accessToken;
            deleteNodeRequest(token, payload)
                .then(() => {
                    if(isTextNode){
                        displaySuccessSnackBar(t("SnackBar.TextDeleted"));
                    }
                    else if (Array.isArray(nodeId[0]) && nodeId[0]?.length > 1) {
                        displaySuccessSnackBar(t("SnackBar.tasksDeleted"));
                    }
                    else if(nodeId) {
                        displaySuccessSnackBar(t("SnackBar.taskDeleted"));
                    }
                })
                .catch(() => {
                    displayErrorSnackBar(t("SnackBar.WorkspaceFailedMsg"));
                    reloadOnApiFail();
                });
        });
    };

    const setNewNodesWithStationTagged = (selected,stationData) => {
        let allNodes = reactFlowInstance.getNodes()
        allNodes.forEach(item => {
            if (selected.includes(item.id)) {
                item.data = {
                    ...item.data,
                    station: stationData?.station_shortname,
                    station_name: stationData?.station_name
                };
            }
        });
        setSingleNodeSelectionRubberband([])
        setAnchorEl(null)
        reactFlowInstance.setNodes(allNodes)
        const taskInstanceIds = `{${selected?.map(Number).join(',')}}`
        autoSaveCanvasStationTagging(stationData?.station_shortname, taskInstanceIds);
    }


    const tagStationToNodes = (stationData) => {

        const selectedContextNodeID = [contextNode?.id]

        if (contextNode?.type === MULTI_SELECTION) {
            setNewNodesWithStationTagged(allSelectedNodes,stationData)
        }

        else if (contextNode?.data.station !== stationData.station_shortname) {
            setNewNodesWithStationTagged(selectedContextNodeID,stationData)
        }
    }

    const onSelectionContextMenu = (e, nodes) => {
        setSingleNodeSelectionRubberband([])
        setMultiSelectedNode(nodes)
        let isGatorOrTextNode = false
        e.preventDefault()
        let allSelectedNodesId = []
        if(nodes.length){
            nodes.forEach((data)=>{
                if(data.type === AGGREGATOR[0] || data.type === INTEGRATOR[0] || data.type === NODE_TEXT){
                    isGatorOrTextNode = true
                }else{
                    allSelectedNodesId.push(data.id)
                }
            })
            setAllSelectedNodes(allSelectedNodesId)
        }
        if(nodes.length === 1){
            setSingleNodeSelectionRubberband(nodes[0])
        }
        if(!isGatorOrTextNode){
            setDropDownOpen(true)
            setcontextNode({ type: MULTI_SELECTION });
            setPosition({ x: e.clientX, y: e.clientY });
            setOpenContext(true);
        }
    }

    const onAddTextButtonClick = useCallback(() => {
        requestAction(() => {
            setAddText(true);
            hideAndResetCPData();
        });
    }, []);

    useEffect(() => {
      return () => {
          // do clean up dispatches here
          dispatch(cleanupWorkspaceManagementState());
          dispatch(cleanupWorkspaceState());
          dispatch(displayTemplates(false));
          sessionStorage.removeItem(SELECTED_VERSION);
      }
    }, []);

    return {
        reactFlowWrapper,
        onPaneClick,
        nodes,
        edges,
        onNodesChange,
        onEdgesChange,
        setReactFlowInstance,
        nodeTypes,
        edgeTypes,
        proOptions,
        addText,
        onAddTextButtonClick,
        openDrawer,
        setOpenDrawer,
        handleOpenDrawer,
        onDragOver,
        onDrop,
        isPanelOpen,
        openControlPanelClick,
        contextHandler,
        position,
        openContext,
        setOpenContext,
        popperId,
        openPopper,
        handleDropdownClick,
        anchorEl,
        setAnchorEl,
        setFontSize,
        onNodeDrag,
        onPanMovement,
        openTextNode,
        selection,
        setSelection,
        useCloseIfOutsideWindow,
        paneContextHandler,
        contextNode,
        setShowPaneContext,
        isAggregatorPanelOpen,
        isCanvasLocked,
        isPublished,
        studyId,
        selectedStudies,
        searchParams,
        selectedNode,
        workspaceloading,
        onDiscardChangesAndRefreshClick,
        taskNodeTypes,
        dropDownOpen,
        setDropDownOpen,
        setDropDownOpenHeader,
        dropDownOpenHeader,
        tagStationToNodes,
        openOutdatedContextPopup,
        onSelectionContextMenu,
        allSelectedNodes,
        singleNodeSelectionRubberband,
        onNodeDragStop,
        onNodeDragStart,
        onSelectionDragStart,
        onSelectionDragStop,
        updatedAt,
        getWorkspaceDetailsApi,
        preparingForAnyCalculation
    };
};

export default useWorkSpaceCanvas;

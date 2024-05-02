import { useState, useRef, useCallback, useEffect } from "react";
import { useEdgesState, useNodesState, MarkerType } from "reactflow";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { useLazyQuery, useMutation, useSubscription } from "@apollo/client";
import { useSelector, useDispatch, batch } from "react-redux";
import { useTheme } from "@mui/styles";

import gql from "graphql-tag"
import TaskNode from "./components/workspaceNodes/taskNode/TaskNode";
import AggIntNodes from "./components/workspaceNodes/AggIntNodes/AggIntNodes";
import planeTextNode from "./components/workspaceNodes/planeTextNode/planeTextNode";
import { OPTIONCODES, projectStatus, taskNodeTypes, taskExecutionStatus } from "@core/enums";
import { DELETE_NODE, UPDATE_WORKSPACE, CREATE_NEW_STUDY_VERSION } from "@core/services/dataService/workSpace/mutations";
import {
    COPIEDNOTSAVED,
    ESCAPE,
    SIMPLE_POPPER,
    SMALL,
    DROP_EFFECT,
    NODE_TEXT,
    NODE_TASK,
    PAN,
    MAX_TEXT_LIMIT,
    DROPDOWN_VERSION,
    CUSTOM_EDGE,
    STUDY_MCP,
    AGGREGATOR,
    INTEGRATOR,
    TEXT_NODE_FONT_SIZE,
    EDGES_ARRAY_AFTER_EDIT,
    SAVE_EDGES_ARRAY,
    DRAG_DROP,
    CIRCULAR_CONNECTION,
    STUDY,
    NEXT_NODEID,
    EXPAND,
    AC_DC_ARRESTOR_TASKIDS,
    MMT_TASKID,
    STATION_SELECTION,
    COPY_NODE,
    DEFAULT_STATION,
    MULTI_SELECTION,
    HISTORY,
} from "@core/constants";
import {
    checkCopiedNodeStatus,
    setProjectIconClick,
    setCanvasInstance,
    saveButton,
    removeUnsavedEdges,
    setTaskNodeFunc,
    conformationPopUpState,
    setShowVersionPopup,
    setSelectedDropdownVersion,
    setMajorVersion,
    getInitialEdges,
    createEdgesFunction,
    deleteEdgesFunction,
    discardDraftFunction,
    handleEdgesOnEdit,
    handleSaveFunc,
    saveEdgesInStorage,
    getEdgesFromStorage,
    setCopiedNodeCurrentStatus,
    setWorkSpaceStatus,
    setWorkspaceId,
    setAllVersions,
    setIsAggregatorPanelOpen,
    setControlPanelStatus,
    setWorkspaceUpdatedAt,
    setOutdatePopup,
    setOutdatedPopupStatus,
    resetButtons,
    setWorkSpaceChangesDoneBy,
    setReleaseNotesAndOutputStatus,
    setUpdatePullClicked,
    setPublishDialog,
    integratorStatus
} from "@pages/workflowManagement/workspaceManagementSlice";
import { useTranslation } from "react-i18next";
import ROUTECONTANT from "@core/routeConstants";
import CustomEdge from "./components/workspaceEdges/customEdge";
import { NumberRegex } from "@core/utilities/regex";
import useSnackBarService from "@core/utilities/useSnackBarService";

import { GET_PROJECT_SELECTED_STUDIES, GET_PROJECT_NAME, GET_WORKSPACE_DETAIL, GET_ALL_PROJECT_ID }
    from "@core/services/dataService/workSpace/queries.js";
import { UPDATE_TIME_SUBSCRIPTION, CONTEXT_UPDATE_STATUS } from "@core/services/dataService/workSpace/subscription";
import { displayTemplates, loadSelectedStudies, resetTemplates, updateSelectedStudyId, cancelTemplate } from "@components/predefinedTemplates/store/predefinedTemplatesSlice.js";
import { setSelectedNodeDetails, setWorkSpaceData, setControlPanelDirty, addingNodeToWorkspace, setInitialNodesData, removingNodeInWorkspace, confirmtionModalPopup, updateIsPublished, updateNavigationNodeDetails, setselectedNodeId, setArresterError, callSaveDraft, loadProjectDetails, setStationData, lockCanvasOutdated, setOpenOutdatedContextPopup } from "./components/store/workspaceSlice";
import { checkCircularConnection } from "@core/utilities/checkCircularConnection";
import { setAggregatorPanelDirty, setGatorRenderData, setGatorValuesData } from '@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice';
import { generateQuery, removeAllSelection } from "./components/store/store.utils";
import { arresterTaskIdExists } from "@core/utilities/arresterTableUtilities";
import { GET_USER_ROLE_PRIVILEGES } from "@core/services/dataService/role/queries";

const nodeTypes = {
    text: planeTextNode,
    task: TaskNode,
    aggregator: AggIntNodes,
    integrator: AggIntNodes,
};

const edgeTypes = {
    customEdge: CustomEdge,
};
const useWorkSpaceCanvas = (props) => {
    //mangement usestates start
    const { urlProjectId, studyShortName } = useParams();
    const workSpaceSliceInfo = useSelector(
        (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
    );
    const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
    const [selectedNode, setNode] = useState(null);
    const [studyFlag, setStudyFlag] = useState(false);
    const [currentProjectStatus, setCurrentProjectStatus] = useState(null);
    const propsisProjectArchived = currentProjectStatus === projectStatus.ARCHIVED || workspaceOutdated === projectStatus.ARCHIVED;  //TODO: update with currentProjectStatus === projectStatus.ARCHIVED
    const [studyId, setStudyId] = useState(null);
    const [getWorkspaceData, { data: workspaceDetail, loading: workspaceloading, error: workspaceError }] = useMutation(GET_WORKSPACE_DETAIL, {fetchPolicy: 'no-cache', refetchQueries: [{query: GET_USER_ROLE_PRIVILEGES}]});
    const [getProjectStatus] = useLazyQuery(GET_PROJECT_NAME, { fetchPolicy: 'no-cache' })
    const [getAllProjectId, { data: projectId, loading: projectloading, error: projectError }] = useLazyQuery(GET_ALL_PROJECT_ID, { fetchPolicy: 'no-cache' });
    const [searchParams, setSearchParams] = useSearchParams();
    const [createStudyVersionWorkSpace] = useMutation(CREATE_NEW_STUDY_VERSION);
    const selectedTemplateId = useSelector((appStore) => appStore.predefinedTemplatesStore.selectedTemplateId);
    const sourceId = useSelector((appStore) => appStore.predefinedTemplatesStore.sourceStudyId);
    const optionCode = useSelector((appStore) => appStore.predefinedTemplatesStore.optionCode);
    const currentWorkspaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);
    const workSpaceId = useSelector(  (state) => state.workspaceStore.canvas.workSpace.workspaceId);
    const selectedWorkspaceID = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo?.selectedDropdownVersionWorkspace );
    const propssaveButton = workSpaceSliceInfo.isWorkSpaceSavedOrNot;
    const [isPublished, setIsPublished] = useState(false);
    const isPublishClicked = workSpaceSliceInfo.isPublished;
    const isUpdatePullClicked = workSpaceSliceInfo.updatePullClicked;
    const [selectedStudies, setSelectedStudies] = useState();
    const [newNodesFromResponse, setNewNodesFromResponse] = useState(false);
    const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
    const [saveApiStatus, setSaveApiStatus]= useState(false);
    const [dropDownOpen,setDropDownOpen] = useState(false);
    const [dropDownOpenHeader,setDropDownOpenHeader] = useState(false);
    const {isInputsHasAnyValidationErrors } = useSelector(
        (state) => {
          const store = state.gatorStore;
          return {
            isInputsHasAnyValidationErrors: store.isInputsHasAnyValidationErrors,
          }
        }
      );

    const setWorkSpaceState = (state) => {
        dispatch(setWorkSpaceStatus(state));
    }
    const [getSelectedStudiesLazy, { refetch }] = useLazyQuery(GET_PROJECT_SELECTED_STUDIES, { fetchPolicy: 'network-only' });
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
    const reactFlowWrapper = useRef(null);
    const [openConfirmationDialog, setConfirmationDialog] = useState(false);
    const [study, setStudy] = useState();
    const [nodes, setNodes, onNodesChange] = useNodesState(
        currentWorkspace.nodes
    );
    const [edges, setEdges, onEdgesChange] = useEdgesState(
        currentWorkspace.edges
    );
    const [reactFlowInstance, setReactFlowInstance] = useState(null);
    const [addText, setAddText] = useState(false);
    const [openDrawer, setOpenDrawer] = useState(false);
    const [panel, setPanel] = useState(false);
    const isDirty = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.IsInputDirty);
    const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);
    const [updateWorkSpace] = useMutation(UPDATE_WORKSPACE);
    const [nodeText, setNodeText] = useState("");
    const [textNodeId, setTextNodeId] = useState("");
    const [fontSize, setFontSize] = useState("");
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [openContext, setOpenContext] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [selection, setSelection] = useState(0);
    const [index, setIndex] = useState(0);
    const [taskNodeText, setTaskNodeText] = useState("");
    const [taskNodeId, setTaskNodeId] = useState("");
    const [taskNodeStatus, setTaskNodeStatus] = useState();
    const [contextNode, setcontextNode] = useState();
    const [deleteNodeConfirmation, setDeleteNodeConfirmation] = useState(false);
    const [nextNodeId, setnextNodeId] = useState();
    const [stageData, setTempStage] = useState();
    const [studyOrStageLabel, setStudyOrStageLabel] = useState();
    const [showPaneContext, setShowPaneContext] = useState(false);
    const [copiedNodeDetails, setCopiedNodeDetails] = useState({});
    const [dataBindingNodes, setDataBindingNodes] = useState(
        currentWorkspace?.workspace_jsonb?.nodes
    );
    const [selectedStudyIndex, setSelectedStudyIndex] = useState(-1);
    const [versionValue, setVersionValue] = useState();
    const [allSelectedNodes,setAllSelectedNodes] = useState([])
    const [singleNodeSelectionRubberband,setSingleNodeSelectionRubberband] = useState()
    const Navigate = useNavigate();
    const openPopper = Boolean(anchorEl);
    const popperId = openPopper ? SIMPLE_POPPER : undefined;
    const { t } = useTranslation();
    const dispatch = useDispatch();


    const [contextEvent, setContextEvent] = useState();
    const [isSelectedNode, setIsSelectedNode] = useState("");
    const isAggregatorPanelOpen = useSelector((store) => store.workSpaceSaveInfo.isAggregatorPanelOpen);
    const [deleteNode] = useMutation(DELETE_NODE);
    const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
    const initialClickedData = {
        isDrawerClicked: false,
        isTextLabelClicked: false,
        isStageClicked: false,
        isNodeClicked: false,
        isStudyClicked: false,
        isNodeRightClicked: false,
        isIntregtorClick: false,
        isAggregatorPanel: false,
        isPublishButtonClicked: false,
        isDashboardButtonClicked: false
    };
    const publishButtonClicked = workSpaceSliceInfo.openPublishDialog;
    const [clicked, setClicked] = useState(initialClickedData);
    const [openIntregtorDrawer, setOpenIntregtorDrawer] = useState(false);
    const [selectedInegratorBtnData, setSelectedInegratorBtnData] = useState({});
    const [nodesBeforeDrag, setNodesBeforeDrag] = useState()
    const isLoggingOutInfo = useSelector((appSlice) => appSlice.appPrivileges.isLoggingOut)
    const navigationNode = useSelector((state) => state.workspaceStore.setNavigationNode);
    const theme = useTheme();
    const workSpaceUsedBy = useSelector((store) => store.workSpaceSaveInfo.workspaceUsedBy_UUID);
    const allNodes = useSelector((state) => state.workspaceStore.canvas?.workSpace?.Nodes);
    const selectedNodeDetails = useSelector((store) => store.workspaceStore.canvas.selectedNode);
    const [updatedAt, setUpdatedAt] = useState("");
    const [isOverride, setIsOverride] = useState(false);
    const [unsavedBindingRemoved,setUnsavedBindingRemoved,] = useState(false)
    const projectVisibility = useSelector((appStore) => appStore.predefinedTemplatesStore.selectedStudies);
    const stationData = useSelector((store) => store.workspaceStore.stationData);
    const openOutdatedContextPopup = useSelector((store) => store.workspaceStore.openOutdatedContextPopup);
    const { data: latestUpdatedWorkspaceTime, loading:updateTimeLoading } = useSubscription(
        UPDATE_TIME_SUBSCRIPTION,
        {
          variables: {
            workspace_id:
              currentWorkspace?.workspaceId || workSpaceSliceInfo.workSpaceId,
          },
          onSubscriptionData: (result) => {
              if(result?.subscriptionData?.data?.workspace[0]?.updated_at !== updatedAt && result?.subscriptionData?.data?.workspace[0]?.updated_by !== workSpaceUsedBy?.user_id){
                  dispatch(setWorkSpaceChangesDoneBy({...result?.subscriptionData?.data?.workspace[0]?.updated_by_user , lastupdated_at: result?.subscriptionData?.data?.workspace[0]?.workspace_updated_at?.updated_at} ));
                  dispatch(setOutdatePopup(true));
                  dispatch(setOutdatedPopupStatus(true));
              }
          }
        }
      );

      const { data: contextOutdatedData} = useSubscription(
        CONTEXT_UPDATE_STATUS,
        {
          variables: {
            workspaceId: workSpaceSliceInfo?.workSpaceId,
          },
        }
      );

    const isContextOutdated = contextOutdatedData?.workspace[0]?.is_context_outdated;

      useEffect(() => {
        if(isContextOutdated) {
            dispatch(setOpenOutdatedContextPopup(true));
            dispatch(lockCanvasOutdated(true));
        } else {
            dispatch(lockCanvasOutdated(false));
        }
      },[isContextOutdated])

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
                Navigate(`/${ROUTECONTANT.NOTFOUND}`);
            };
        })
    }, [urlProjectId])

    const validProjectIDs = projectId?.project?.map(e => (e?.project_id?.toString()));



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

    const getWorkspaceDetailsApi = () => {
        getWorkspaceData({
            variables: {
                projectid: urlProjectId,
                studyid: studyId,
                version: (isOverride || isUpdatePullClicked) ? workSpaceSliceInfo?.majorVersion : workSpaceSliceInfo?.selectedDropDownVersion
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
                    dispatch(
                        setWorkspaceUpdatedAt(
                            res?.data?.get_specific_or_latest_workspace_version[0]?.updated_at
                        )
                    );
                    setUpdatedAt((prevState) => prevState = res?.data?.get_specific_or_latest_workspace_version[0]?.updated_at);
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
                        dispatch(getInitialEdges(newItems?.workspace_jsonb?.edges));
                        setNewNodesFromResponse(false)
                        return newItems;
                    });
                } else {
                    dispatch(setWorkspaceId(res?.data?.get_specific_or_latest_workspace_version[0]?.workspace_id))
                    if (currentProjectStatus && currentProjectStatus !== projectStatus.ARCHIVED) {
                        dispatch(displayTemplates(false))
                    };
                }
                if (res?.data?.allversions?.length === 0) {
                    dispatch(displayTemplates(true));
                    dispatch(cancelTemplate(false));
                    dispatch(setMajorVersion(1));
                    dispatch(setAllVersions([{ version_num: '1', display_name: '1' }]));
                }
                else if (res?.data?.allversions?.length > 0) {
                    dispatch(setAllVersions(res?.data?.allversions));
                }
                dispatch(setSelectedDropdownVersion(""));
                {
                    res?.data?.get_specific_or_latest_workspace_version[0]?.version_num && res?.data?.get_specific_or_latest_workspace_version[0]?.version_num !== undefined
                        ? Navigate(`/${ROUTECONTANT.WORKSPACE}/${urlProjectId}/${studyShortName}/V${res?.data?.get_specific_or_latest_workspace_version[0]?.version_num}/${searchParams?.get(HISTORY) ? `?expand=${searchParams?.get(EXPAND)}&history=${searchParams?.get(HISTORY)}` : searchParams?.get(EXPAND) ? `?expand=${searchParams?.get(EXPAND)}` : ''}`)
                        : Navigate(`/${ROUTECONTANT.WORKSPACE}/${urlProjectId}/${studyShortName}/V${workSpaceSliceInfo.majorVersion}/${searchParams?.get(HISTORY) ? `?expand=${searchParams?.get(EXPAND)}&history=${searchParams?.get(HISTORY)}` : searchParams?.get(EXPAND) ? `?expand=${searchParams?.get(EXPAND)}` : ''}`)
                }
                dispatch(setOutdatePopup(false));
                dispatch(setOutdatedPopupStatus(false));
                dispatch(resetButtons());
                if (isUpdatePullClicked) {
                    dispatch(setUpdatePullClicked(false));
                }
            });
    }

    const onDiscardChangesAndRefreshClick = () => {
        dispatch(setOutdatePopup(false));
        dispatch(setOutdatedPopupStatus(false));
        dispatch(resetButtons());
        setWorkSpaceState(true);
        window.location.reload();
    }
    useEffect(() => {
        setIsOverride(isUpdatePullClicked)
        setCurrentWorkspace(initialWorkspaceState)
        if (urlProjectId && studyId) {
            getWorkspaceDetailsApi();
        }
    }, [studyId, studyFlag, studyShortName, workSpaceSliceInfo.majorVersion, isPublishClicked, workSpaceSliceInfo.overRideFlag, selectedStudies, isUpdatePullClicked]);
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
                    setCurrentProjectStatus(res?.data?.project[0]?.status);
                }
            }).catch(error => {

            });
    }, [urlProjectId, selectedStudies])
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
                        sourcestudyid: sourceId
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
    //props.setStudyId
    const handleStudyChange = (id) => {
        setStudyId(id);
        dispatch(updateSelectedStudyId(id));
        refetch({
            project_id: urlProjectId
        });
    }

    //props.nodeSelection
    const handleNodeSelection = (newNode) => {
        dispatch(setWorkSpaceData({ Nodes: reactFlowInstance?.getNodes() }))
        setNode(newNode);
    }
    //management functions end

    useEffect(() => {
        if (!panel && !outdatedPopup) {
            sessionStorage.removeItem(EDGES_ARRAY_AFTER_EDIT)
            sessionStorage.removeItem(SAVE_EDGES_ARRAY)
        }
        if (!isLoggingOutInfo && !outdatedPopup) {
            if (isDirty || isAggregatorPanelDirty || !workSpaceSliceInfo.isWorkSpaceSavedOrNot) {
                window.addEventListener("beforeunload", handleLeavePage);
            }

            return () => {
                window.removeEventListener("beforeunload", handleLeavePage);
            };
        }
    }, [isDirty, workSpaceSliceInfo.isWorkSpaceSavedOrNot, isLoggingOutInfo, panel, outdatedPopup, isAggregatorPanelDirty]);

    // function to check for dirty and display popup when user tries to refresh page
    const handleLeavePage = (e) => {
        let confirmationMessage = t("WorkspaceDirtyWarningMsg");
        e.returnValue = confirmationMessage;
        return confirmationMessage;
    };
    useEffect(() => {
        if (
            workSpaceSliceInfo.projectIconClick &&
            !workSpaceSliceInfo.isWorkSpaceSavedOrNot && !outdatedPopup
        ) {
            setConfirmationDialog(true);
        }
        if (workSpaceSliceInfo.projectIconClick && !outdatedPopup) {
            setConfirmationDialog(true);
        }
    }, [workSpaceSliceInfo.projectIconClick]);

    useEffect(() => {
        if (
            workSpaceSliceInfo.isControlPanelChangesSaved &&
            workSpaceSliceInfo.projectIconClick &&
            workSpaceSliceInfo.saveDraftAggregator
        ) {
            setConfirmationDialog(true);
        }
    }, [
        workSpaceSliceInfo.projectIconClick,
        workSpaceSliceInfo.isControlPanelChangesSaved,
        workSpaceSliceInfo.saveDraftAggregator,
    ]);

    const keydownHandler = (event) => {
        if (
            !propsisProjectArchived &&
            !(isPublished && studyShortName === STUDY_MCP)
        ) {
            if (event?.ctrlKey && event?.key?.toLowerCase() === "s") {
                event.preventDefault();
                reactFlowWrapper.current.focus();
                if (openConfirmationDialog) {
                    handleSaveConfirmation();
                    setConfirmationDialog(false);
                }
                if (propssaveButton === true && isDirty === true) {
                    setTimeout(() => {
                        workSpaceSliceInfo.saveDraftFunction();
                    }, 10);
                } else {
                    if (!propssaveButton) {
                        handleSaveClick();
                    }
                }
            }
        }
    };

    useEffect(() => {
        if (projectId && !validProjectIDs?.includes(urlProjectId)) {
            Navigate(`/${ROUTECONTANT.NOTFOUND}`);
        }
    }, [projectId, urlProjectId]);

    useEffect(() => {
        if (searchParams?.get("expand")) {
            const sourceStudyId =
                currentWorkspace?.workspace_jsonb?.nodes?.find((item) => {
                    return (
                        searchParams?.get("expand").toLowerCase().trim() ===
                        item?.data?.label?.toLowerCase().trim()
                    );
                });
            if (sourceStudyId) {
                dispatch(setSelectedNodeDetails(sourceStudyId));
                setSelectedInegratorBtnData(sourceStudyId?.data);
            }
        }
        if (selectedStudies !== undefined) {
            const study = selectedStudies?.study.find(
                (e) => studyShortName.toUpperCase() === e.short_name.toUpperCase()
            );

            const isValidStudy =
                selectedStudies?.project[0]?.selected_studies?.includes(
                    study?.study_id
                );
            isValidStudy && setSelectedStudyIndex(study?.study_id);
            if (!isValidStudy) {
                Navigate(`/${ROUTECONTANT.NOTFOUND}`);
            }
        }
    }, [
        selectedStudies,
        studyShortName,
        searchParams.get("expand"),
        currentWorkspace,
        selectedStudyIndex,
    ]);

    useEffect(() => {
        let selectedNodeData =
            reactFlowInstance
                ?.getNodes()
                ?.find(
                    (e) =>
                        e?.data?.label?.toLowerCase() ===
                        searchParams?.get("expand")?.toLowerCase()
                ) ||
            currentWorkspace?.workspace_jsonb?.nodes?.find(
                (e) =>
                    e?.data?.label?.toLowerCase()?.trim() ===
                    searchParams?.get("expand")?.toLowerCase()
            );
        let nodeHighlightArray =
            reactFlowInstance
                ?.getNodes()
                ?.map((e) =>
                    e?.data?.label?.toLowerCase() ===
                        searchParams?.get("expand")?.toLowerCase()
                        ? { ...e, selected: true }
                        : { ...e, selected: false }
                ) ||
            currentWorkspace?.workspace_jsonb?.nodes?.map((e) =>
                e?.data?.label?.toLowerCase()?.trim() ===
                    searchParams?.get("expand")?.toLowerCase()
                    ? { ...e, selected: true }
                    : { ...e, selected: false }
            );
        if (
            selectedNodeData === undefined &&
            currentWorkspace?.workspace_jsonb?.nodes.length > 0
        ) {
            setSearchParams({});
        }
        if (
            selectedNodeData != undefined &&
            (currentWorkspace?.workspace_jsonb?.nodes?.length > 0 || reactFlowInstance?.getNodes()?.length > 0)
        ) {
            if(searchParams?.get("expand")){
                setPanel(true);
            }
            reactFlowInstance?.setNodes(nodeHighlightArray);
            handleNodeSelection(selectedNodeData);
            reactFlowInstance?.setViewport({
                x: -selectedNodeData.position.x + window.innerWidth / 2,
                y: -selectedNodeData.position.y + window.innerHeight / 5,
                zoom: 1,
            });
        }
    }, [
        currentWorkspace,
        searchParams.get("expand"),
        selectedStudyIndex,
    ]);

    useEffect(() => {
        if(unsavedBindingRemoved){
            setSelection(index);
            if (study && study?.study_id) {
                handleStudyChange(study.study_id);
            }
            handleSaveClick();
            Navigate(
                `/${ROUTECONTANT.WORKSPACE}/${urlProjectId}/${study?.short_name}/V${workSpaceSliceInfo?.majorVersion}`
            );
            resetDefaults();
            setUnsavedBindingRemoved(false)
        }
    }, [unsavedBindingRemoved])

    /**
     * function to set modal and panel to true when isDirty is true
     */
    const setConfirmationModalTrue = () => {
        setConfirmationDialog(true);
        setPanel(true);
    };

    const escFunction = (event) => {
        if (event.key === ESCAPE) {
            if (isDirty === true || isAggregatorPanelDirty === true) {
                setConfirmationModalTrue();
            } else {
                setOpenIntregtorDrawer(false);
                setOpenDrawer(false);
                setPanel(false);
                unSelectAllNodes();
            }
        }
    };

    useEffect(() => {
        if (!isDirty) {
            dispatch(setControlPanelDirty(false));
        }
    }, [isDirty]);

    useEffect(() => {
        if (reactFlowInstance && currentWorkspace.workspace_jsonb) {
            const allTaskNodes = JSON.parse(
                JSON.stringify({ ...currentWorkspace.workspace_jsonb })
            );

            batch(() => {
                dispatch(setCanvasInstance(reactFlowInstance));
                dispatch(removeUnsavedEdges(undoUnsavedBindingConnections));
                dispatch(saveButton(setWorkSpaceState));
                dispatch(setTaskNodeFunc(setTaskNodeStatus));
                dispatch(createEdgesFunction(createNodeConnectionForDatabinding));
                dispatch(deleteEdgesFunction(deleteNodeConnections));
                dispatch(discardDraftFunction(discardAllEdges));
                dispatch(handleEdgesOnEdit(handleEdgesOnEditDatabinding));
                dispatch(handleSaveFunc(handleSaveClick));
                dispatch(saveEdgesInStorage(saveEdgesToSessionStorage));
                dispatch(getEdgesFromStorage(getEdgesArrayFromStorage));
                dispatch(setInitialNodesData(currentWorkspace?.workspace_jsonb?.nodes))
                dispatch(confirmtionModalPopup(setConfirmationModalTrue));
                dispatch(setIsAggregatorPanelOpen(false));
            });

            setnextNodeId(allTaskNodes.nextNodeId);

            const addCustom = allTaskNodes.nodes.map((element) => ({
                ...element,
                data: {
                    ...element.data,
                    textNodeHandler,
                    reactFlowInstance,
                    setTaskNodeText,
                    setTaskNodeId,
                    setTaskNodeStatus,
                    isProjectArchived: propsisProjectArchived,
                    isPublished: isPublished,
                    setOpenContext,
                    setAnchorEl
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

            setDataBindingNodes(addCustom);
            onRestore(newWorkSpaceObj);


            let nodeHighlightArray = reactFlowInstance
                ?.getNodes()
                ?.map((e) => e?.data?.label?.toLowerCase() === searchParams?.get("expand")
                    ? { ...e, selected: true }
                    : { ...e, selected: false }
                );
            reactFlowInstance.setNodes(nodeHighlightArray);
        }
        const expandStatusOnReload = searchParams?.get("expand")

        if (!expandStatusOnReload) {
            setPanel(false)
        }

    }, [currentWorkspace.workspace_jsonb, reactFlowInstance]);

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
                            fontSize
                        },
                    };
                })
            );
        }
    }, [nodeText, textNodeId, fontSize, setNodes]);

    useEffect(() => {
        document.addEventListener("keydown", escFunction, false);
        return () => {
            document.removeEventListener("keydown", escFunction, false);
        };
    }, [escFunction]);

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
                            taskNodeText,
                            setSaveButton: setWorkSpaceState,
                            setTaskNodeStatus,
                            taskNodeStatus,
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
        const handleKeyDown = (event) => {
            if (event.ctrlKey && event.key.toLowerCase() === "s") {
                event.preventDefault();
                reactFlowWrapper.current.focus();
                if (!propssaveButton) {
                    handleSaveClick();
                }
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);
    const resetDefaults = () => {
        setClicked((prevState) => ({
            ...initialClickedData,
        }));
    };
    // TODO:  Commented below code revisit again
    useEffect(() => {
        if (taskNodeStatus) {

            setNodes((nds) =>
                nds.map((node) => {
                    if (taskNodeStatus?.get_aggregator_table_instance_data !== undefined && taskNodeStatus?.get_aggregator_table_instance_data[0]?.aggregator_table_id === node?.data?.tableId && node?.type === INTEGRATOR[0]) {
                        return {
                            ...node,
                            execution_status:
                                taskNodeStatus?.get_aggregator_table_instance_data[0]?.pulled_status,
                            data: {
                                ...node.data,
                                current_status:
                                    taskNodeStatus?.get_aggregator_table_instance_data[0]?.pulled_status
                            },
                        }
                    }
                    if (taskNodeStatus?.task_instance_execution !== undefined && node?.id == taskNodeStatus?.task_instance_execution[0]?.task_instance_id) {
                        return {
                            ...node,
                            execution_status:
                                taskNodeStatus?.task_instance_execution[0]?.execution_status,
                            data: {
                                ...node.data,
                                current_status:
                                    taskNodeStatus?.task_instance_execution[0]?.execution_status
                            },
                        };
                    }
                    else {
                        return node;
                    }
                })
            );
        dispatch(integratorStatus(nodes))
        }
    }, [taskNodeStatus, panel]);

    const addTextNode = (event) => {
        removeAllSelection()
        event.preventDefault();
        if (isDirty === true || isAggregatorPanelDirty === true) {
            setConfirmationModalTrue();
        } else if (workSpaceSliceInfo?.saveDraftAggregator === true) {
            setConfirmationModalTrue();
            setPanel(false);
        } else {
            setPanel(false);
            setOpenIntregtorDrawer(false);
            dispatch(setIsAggregatorPanelOpen(false));
            setSearchParams({});
            dispatch(setSelectedNodeDetails({}));
            let nodeId = nextNodeId?.toString();

            const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();

            // check if the dropped element is valid
            const position = reactFlowInstance.project({
                x: event.clientX - reactFlowBounds.left,
                y: event.clientY - 85 - reactFlowBounds.top,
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
                if (!outdatedPopup) {
                    setWorkSpaceState(false);
                }


            }
            setTextNodeId(nodeId);
        }
    };

    const unSelectAllNodes = () => {
        setSearchParams({});
        dispatch(setSelectedNodeDetails({}));
        reactFlowInstance.setNodes(
            reactFlowInstance.getNodes().map((value, index) => {
                value.selected = false;
                return value;
            })
        );
    };

    const handleOpenDrawer = () => {
        if (isDirty === true || isAggregatorPanelDirty === true) {
            setConfirmationModalTrue();
            setClicked((prevState) => ({
                ...initialClickedData,
                isDrawerClicked: true,
            }));
        } else if (workSpaceSliceInfo.saveDraftAggregator === true) {
            setConfirmationModalTrue();
            setClicked((prevState) => ({
                ...initialClickedData,
                isDrawerClicked: true,
            }));
        } else {
            dispatch(setIsAggregatorPanelOpen(false));
            setOpenDrawer(true);
            unSelectAllNodes();
            setPanel(false);
            setOpenIntregtorDrawer(false);
            setSearchParams({});
            handleNodeSelection(null);
        }
    };

    const handleOpenIntregtorDrawer = (data) => {
        setSearchParams({});
        if (openIntregtorDrawer === false) {
            setOpenIntregtorDrawer(true);
            setSelectedInegratorBtnData(data);
            setOpenDrawer(false);
            setPanel(false);
            setClicked((prevState) => ({
                ...initialClickedData,
                isIntregtorClick: true,
            }));
            setSearchParams({ expand: data?.label.toLowerCase() });
        } else {
            setOpenIntregtorDrawer(false);
            unSelectAllNodes();
            setSearchParams({ expand: data?.label.toLowerCase() });
        }
    };

    const openControlPanelClick = (event, node) => {
        event.stopPropagation();
        if (!isDirty) {
            dispatch(setSelectedNodeDetails(node));
            dispatch(setArresterError(false));
        }
        if (isDirty === true || isAggregatorPanelDirty === true && isSelectedNode != node.id) {
            let nodeHighlightArray = reactFlowInstance
                ?.getNodes()
                ?.map((e) =>
                    e?.data?.label?.toLowerCase() === searchParams?.get("expand")
                        ? { ...e, selected: true }
                        : { ...e, selected: false }
                );
            reactFlowInstance.setNodes(nodeHighlightArray);
            setConfirmationModalTrue();
            setClicked((prevState) => ({
                ...initialClickedData,
                isNodeClicked: true,
            }));
            if (node) {
                const selectedNode = nodes.find((i) => node.id === i.id);
                dispatch(updateNavigationNodeDetails(selectedNode));
            }
        } else if (workSpaceSliceInfo?.saveDraftAggregator === true) {
            let nodeHighlightArray = reactFlowInstance
                ?.getNodes()
                ?.map((e) =>
                    e?.data?.label?.toLowerCase() === searchParams?.get("expand")
                        ? { ...e, selected: true }
                        : { ...e, selected: false }
                );
            reactFlowInstance.setNodes(nodeHighlightArray);
            setConfirmationModalTrue();
            setPanel(false);
            setClicked((prevState) => ({
                ...initialClickedData,
                isNodeClicked: true,
            }));
            if (node) {
                const selectedNode = nodes.find((i) => node.id === i.id);
                dispatch(updateNavigationNodeDetails(selectedNode))
            }
        } else {
            if (node.type !== taskNodeTypes.text && node.type !== taskNodeTypes.aggregator) {
                if (node && node?.id) {
                    setIsSelectedNode(node.id);
                }
                setSearchParams({ expand: node?.data?.label.toLowerCase() });
                handleNodeSelection(node);
            }
            if (node.type === taskNodeTypes.text) {
                event.preventDefault();
                event.stopPropagation();
                setPanel(false);
                return;
            } else if (
                node.type === taskNodeTypes.aggregator
            ) {
                setPanel(true);
                if (node && node?.id) {
                    setIsSelectedNode(node.id);
                }
                setSearchParams({ expand: node?.data?.label.toLowerCase() });
                handleNodeSelection(node);
                dispatch(setGatorRenderData([]));
                dispatch(setGatorValuesData([]));
                setOpenDrawer(false);
                setOpenIntregtorDrawer(false);
                return;
            } else if (node.type === taskNodeTypes.integrator) {
                event.preventDefault();
                event.stopPropagation();
                dispatch(setIsAggregatorPanelOpen(false));
                handleOpenIntregtorDrawer(node?.data);
                return;
            } else {
                event.preventDefault();
                setOpenDrawer(false);
                setOpenIntregtorDrawer(false);
                handleOpenPanel();
                dispatch(setIsAggregatorPanelOpen(false));
            }
        }
        removeAllSelection()
    };

    const proOptions = {
        hideAttribution: true,
    };

    const handlePanelMovement = () => {
        if (panel && !isDirty || !isAggregatorPanelDirty) {
            setPanel(false);
            dispatch(setSelectedNodeDetails({}));
        }
        if (workSpaceSliceInfo.isControlPanelChangesSaved === true) {
            let nodeHighlightArray = reactFlowInstance
                ?.getNodes()
                ?.map((e) =>
                    e?.data?.label?.toLowerCase() === searchParams?.get("expand")
                        ? { ...e, selected: true }
                        : { ...e, selected: false }
                );
            reactFlowInstance.setNodes(nodeHighlightArray);
            setConfirmationDialog(true);
        }
        if (workSpaceSliceInfo.saveDraftAggregator === true) {
            let nodeHighlightArray = reactFlowInstance
                ?.getNodes()
                ?.map((e) =>
                    e?.data?.label?.toLowerCase() === searchParams?.get("expand")
                        ? { ...e, selected: true }
                        : { ...e, selected: false }
                );
            reactFlowInstance.setNodes(nodeHighlightArray);
            setConfirmationModalTrue();
        }
        if (workSpaceSliceInfo.isControlPanelChangesSaved === false) {
            setSearchParams({});
        }
    };

    const onDragOver = useCallback((event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = DROP_EFFECT;
    }, []);


    const onNodeDrag = useCallback(
        (event, node) => {
            if (isDirty === true || isAggregatorPanelDirty === true) {
                setConfirmationDialog(true);
                setWorkSpaceState(false)
            } else {
                event.preventDefault();
                setOpenContext(false);
                setAnchorEl(null);
                handlePanelMovement();
                checkOverlapping(node);
                if (!outdatedPopup) {
                    setWorkSpaceState(false);
                }
            }
        },
        [workSpaceSliceInfo.isControlPanelChangesSaved, reactFlowInstance, nodesBeforeDrag]
    );

    const onNodeDragStart = (evt, node) => {
        setNodesBeforeDrag(reactFlowInstance?.getNodes())
    };

    //PREVENT OVERLAPPING OF NODES LOGIC
    const checkOverlapping = (draggedNode, dragDrop) => {
        const allNodes = reactFlowInstance?.getNodes();
        // Check for overlap with other nodes
        const overlappingNode = allNodes.find((n) => {
            if (n.id === draggedNode.id) {
                // Skip checking against itself
                return false;
            }
            if (n.type === NODE_TEXT) {
                return false
            }
            // Check for overlap on any side
            const overlapsHorizontally =
                draggedNode.position.x < n.position.x + n.width &&
                draggedNode.position.x + draggedNode.width > n.position.x;
            const overlapsVertically =
                draggedNode.position.y < n.position.y + n.height &&
                draggedNode.position.y + draggedNode.height > n.position.y;

            return overlapsHorizontally && overlapsVertically;
        });

        if (dragDrop === DRAG_DROP && overlappingNode) {
            return true;
        }
        if (overlappingNode && !dragDrop && draggedNode.type !== NODE_TEXT) {
            // If overlap is detected, reset the position to the initial position
            reactFlowInstance.setNodes(nodesBeforeDrag);
        }
    }

    const onDrop = (event) => {
        event.preventDefault();
        let counter = 0;
        let newNode = {};
        let nodeLabelNumber = [];
        let allNodesLabelNumber = [];
        let lastNumber = 0;

        //This function for getting the last number of the label and push it into the array
        const getNumberFromLabel = (label, array) => {
            lastNumber = label.match(/[1-9][0-9]*/);
            if (lastNumber !== null) {
                array.push(parseInt(lastNumber[0]));
            }
        };

        setnextNodeId(nextNodeId + 1);
        let nodeId = nextNodeId?.toString();

        const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();

        const data = JSON.parse(
            event.dataTransfer.getData("application/reactflow")
        );

        const position = reactFlowInstance.project({
            x: event.clientX - 30 - reactFlowBounds.left,
            y: event.clientY - 80 - reactFlowBounds.top,
        });

        nodes.forEach((nodeData) => {
            //here all task nodes last labels number will be pushed into the allNodesLabelNumber array
            if (nodeData.type === taskNodeTypes.task) {
              getNumberFromLabel(nodeData.data.label, allNodesLabelNumber);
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
            if (
              nodeData.data.label === `${data?.task_name} ${counter}` &&
              nodeData.data.taskName === data?.task_name
            ) {
              counter = maxValOFNode + 1;
            }
          });
      
          nodes.forEach((nodeData) => {
            //here i am comparing if the new label is not already present in the canvas and check if there task name are not same
            // this condition is because if someone try to change the label of AC cable tp MCT or any other node label, label can be same but task name will be different so it will take the
            //max value for all nodes and +1 if already exists
            if (
              nodeData.data.label === `${data?.task_name} ${counter}` &&
              nodeData.data.taskName !== data?.task_name
            ) {
              counter = maxValOfAllNodes + 1;
            }
          });

        let defaultStationSiteName = stationData?.filter((data)=>data?.station_shortname === DEFAULT_STATION)[0]?.station_name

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
                description: data?.description,
                taskName: data?.task_name,
                study_resource_group_id: data?.study_resource_group_id,
                study_id: data?.source_study_id,
                taskType: data?.task_type,
                version: data?.version,
                workspaceId: currentWorkspace.workspaceId,
                setTaskNodeStatus,
                station:DEFAULT_STATION,
                station_name:defaultStationSiteName
            },
        };

        const overlappingDetected = checkOverlapping(newNode, DRAG_DROP)
        if (!overlappingDetected) {
            reactFlowInstance.addNodes(newNode);
            dispatch(addingNodeToWorkspace(newNode));
            if (!outdatedPopup) {
                setWorkSpaceState(false);
            }
        }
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

    const onSave = useCallback(
        (handleSaveCallback) => {
            if (reactFlowInstance) {
                const flow = reactFlowInstance.toObject();

                dispatch(getInitialEdges(flow.edges));

                if (handleSaveCallback)
                    handleSaveCallback(flow.nodes, flow.edges, flow.viewport);
            }
        },
        [reactFlowInstance]
    );

    const handleSaveClick = (onSuccess) => {
        if (!isInputsHasAnyValidationErrors||selectedNodeDetails.nodeDetails.type!==AGGREGATOR[0]) {
            setSaveApiStatus(true);
            onSave((nodes, edges, viewport) => {
                updateWorkspaceData(
                    currentWorkspace?.workspaceId || workSpaceSliceInfo.workSpaceId,
                    nodes,
                    edges,
                    viewport,
                    onSuccess
                );
                dispatch(setControlPanelStatus(false));
                setWorkSpaceState(true);
            });
        }
    };

    const updateWorkspaceData = (
        workSpaceId,
        nodes,
        edges,
        viewport,
        onSuccess
    ) => {
        updateWorkSpace({
            variables: {
                workspaceid: workSpaceId,
                workspacejson: {
                    project_id: urlProjectId,
                    workspaceId: workSpaceId,
                    study_id: studyId,
                    nodes: nodes,
                    edges: edges,
                    viewport: viewport,
                    nextNodeId: nextNodeId,
                },
                client_updated_at: updatedAt
            },
        })
            .then((res) => {
                if (res?.data?.fun_insert_task_instance[0]?.is_outdated) {
                    displayErrorSnackBar(t("WorkspaceFailedMsg"));
                } else {
                    setUpdatedAt((prevState) => prevState = res?.data?.fun_insert_task_instance[0]?.updated_at);
                    dispatch(
                        setWorkspaceUpdatedAt(res?.data?.fun_insert_task_instance[0]?.updated_at));  
                  displaySuccessSnackBar(t("WorkspaceSuccessMsg"));
                  setWorkSpaceState(true);
                  if (newNodesFromResponse === false) {
                    let newNodeData =
                      res?.data?.fun_insert_task_instance[0]?.workspace_jsonb
                        ?.nodes;
                    const newData = newNodeData.map((element) => ({
                      ...element,
                      data: {
                        ...element.data,
                        textNodeHandler,
                        reactFlowInstance,
                        setTaskNodeText,
                        setTaskNodeId,
                        setTaskNodeStatus,
                        setSaveButton: setWorkSpaceState,
                        setOpenContext,
                        setAnchorEl
                      },
                    }));
                    reactFlowInstance.setNodes(newData);
                    dispatch(getInitialEdges(res?.data?.fun_insert_task_instance[0]?.workspace_jsonb.edges))
                  }
                  if(panel && (isDirty || isAggregatorPanelDirty)){
                    dispatch(callSaveDraft());
                    }
                  setSaveApiStatus(false);
                  if (!onSuccess) return;
                  onSuccess();
                }
            })
            .catch((error) => {
                displayErrorSnackBar(t("WorkspaceFailedMsg"));
                setWorkSpaceState(false);
            });
    };
    /**
     * Handling the bottom drawer for show zoom in out control in UI
     */
    const handleOpenPanel = () => {
        setPanel(true);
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
        setcontextNode(node);
        setDropDownOpen(true)
        setDropDownOpenHeader(false)
        setSingleNodeSelectionRubberband([])
        dispatch(setselectedNodeId(node.id));
        setAnchorEl(null)
        if (node.type === NODE_TEXT) {
            e.preventDefault();
            setPosition({ x: e.clientX, y: e.clientY });
            setOpenContext(true);
            setAnchorEl(null);
            setTextNodeId(node.id);
            setFontSize(node.data.fontSize);
            setNodeText(node.data.textValue);
            setPosition({ x: e.clientX, y: e.clientY });
        }

        if (node.type === NODE_TASK) {
            if (isDirty || isAggregatorPanelDirty) {
                setConfirmationModalTrue();
                setClicked((prevState) => ({
                    ...initialClickedData,
                    isNodeRightClicked: true,
                }));
            } else {
                setPositionAndOpenContextMenu(e, node);
            }
        }if(node.type === taskNodeTypes.aggregator){
            setOpenContext(false)
        }
    };

    //pan context or canvas context menu
    const paneContextHandler = (e) => {
        if (showPaneContext === true) {
            e.preventDefault();
            setPosition({ x: e.clientX, y: e.clientY });
            setcontextNode({ type: PAN });
            setOpenContext(true);
            setAnchorEl(null);
        }
    };
    //Copy a task node from the context menu
    const copyNode = () => {
        let nodeId = nextNodeId?.toString();
        const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();

        const nodePosition = reactFlowInstance.project({
            x: position.x - reactFlowBounds.left,
            y: position.y - 85 - reactFlowBounds.top,
        });

        let allTaskArray = [];
        let allNodesLabel = [];
        let lastNumber = "";
        let lastTwoChars = "";
        //for getting the last number from the end of the string of task node label
        const getNumberFromLabel = (label, array) => {
            if (label !== null) {
                lastTwoChars = label
                    ?.toString()
                    ?.trim()
                    ?.substring(label.length - 2, label.length);
            }
            lastNumber = lastTwoChars.match(NumberRegex);
            if (lastNumber !== null) {
                array.push(parseInt(lastNumber[0]));
            }
        };

        nodes.forEach((nodeData) => {
            if (nodeData.type === taskNodeTypes.task) {
                getNumberFromLabel(nodeData.data.label, allNodesLabel);
            }

            if (nodeData.data.taskName === copiedNodeDetails.data.taskName) {
                getNumberFromLabel(nodeData.data.label, allTaskArray);
            }
        });

        let maxValOFNode = Math.max.apply(Math, allTaskArray);
        let maxValOfAllNodes = Math.max.apply(Math, allNodesLabel);
        let copiedNodeLable = copiedNodeDetails?.data?.label?.toString().trim();
        let lastNumCopiedNode = copiedNodeLable.substring(copiedNodeLable.length - 2, copiedNodeLable.length);

        let labelWithNoNumber = copiedNodeLable.substring(0, copiedNodeLable.length - 2) +
            lastNumCopiedNode.replace(NumberRegex, "");

        let newNodeLabel = `${labelWithNoNumber.trim()}${" "}${maxValOFNode <= 0 ? 1 : maxValOFNode + 1
            }`;

        nodes.forEach((nodeData) => {
            if (nodeData.data.label === newNodeLabel) {
                newNodeLabel = `${labelWithNoNumber}${maxValOFNode <= 0 ? 1 : maxValOfAllNodes + 1
                    }`;
            }
        });

        let checkCopiedId = copiedNodeDetails?.data?.copiedFrom;
        dispatch(setCopiedNodeCurrentStatus(copiedNodeDetails.data.current_status));
        const newNode = {
            id: nodeId,
            type: taskNodeTypes.task,
            position: nodePosition,
            width: 60,
            height: 60,
            selected: false,
            data: {
                id: nodeId,
                label: newNodeLabel,
                taskId: copiedNodeDetails.data.taskId,
                taskName: copiedNodeDetails.data.taskName,
                study_resource_group_id:
                    copiedNodeDetails?.data?.study_resource_group_id,
                description: copiedNodeDetails.data.description,
                workspaceId: copiedNodeDetails.data.workspaceId,
                copiedFrom: checkCopiedId ? checkCopiedId : copiedNodeDetails?.id,
                setTaskNodeStatus,
                version: copiedNodeDetails.data.version,
                current_status: 
                    (copiedNodeDetails.data.taskId === MMT_TASKID ||
                        arresterTaskIdExists(copiedNodeDetails?.data?.study_resource_group_id)) && 
                    (copiedNodeDetails.data.current_status === taskExecutionStatus.Uninitialized ||
                        copiedNodeDetails.data.current_status === undefined)
                    ? copiedNodeDetails.data.current_status
                    : taskExecutionStatus.New,
                    station:copiedNodeDetails.data.station            },
        };

        const checkOverLapping = checkOverlapping(newNode, DRAG_DROP)
        if (!checkOverLapping) {
            reactFlowInstance.addNodes(newNode);
            dispatch(addingNodeToWorkspace(newNode));
            setShowPaneContext(false);
            setnextNodeId(nextNodeId + 1);
            if (!outdatedPopup) {
                setWorkSpaceState(false);
            }

            //COPY EDGES FOR DATABINDING IF COPIED NODE HAVE BINDINGS AND EDGES
            const getAllEdges = reactFlowInstance?.getEdges();
            const edgeDetails = `t${copiedNodeDetails?.id}`;
            const newEdgesCreated = [];
            let newEdgesArrayObj = [];
            getAllEdges.map((data) => {
                if (data.id) {
                    let edgeId = data.id;
                    const foundEdgeId = data?.id?.substring(0, data.id.indexOf("-"));
                    if (edgeId.indexOf(edgeDetails) > -1 && edgeDetails === foundEdgeId) {
                        let newEdgeObject = {
                            id: `t${nodeId}-s${data.source}`,
                            type: data.type,
                            count: data.count,
                            source: data.source,
                            target: nodeId,
                            markerEnd: data.markerEnd,
                        };
                        reactFlowInstance?.addEdges(newEdgeObject);
                        newEdgesCreated.push(newEdgeObject);
                    }
                }
            });
            reactFlowWrapper.current.focus();
            const initialEdges = workSpaceSliceInfo?.getInitialEdges;
            if(initialEdges){
                newEdgesArrayObj = [...initialEdges, ...newEdgesCreated];
            }
            dispatch(getInitialEdges(newEdgesArrayObj));
            dispatch(checkCopiedNodeStatus(COPIEDNOTSAVED));
        }
    };

    //Copy a text node from the context menu
    const copyTextNode = (event) => {
        let nodeId = nextNodeId?.toString();
        const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
        const position = reactFlowInstance.project({
            x: event.clientX - 60 - reactFlowBounds.left,
            y: event.clientY - 130 - reactFlowBounds.top,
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
                setFontSize,
            },
        };

            reactFlowInstance.addNodes(newNode);
            dispatch(addingNodeToWorkspace(newNode));
            setnextNodeId(nextNodeId + 1);
            setAddText(false);
            setTextNodeId(nodeId);
            if (!outdatedPopup) {
                setWorkSpaceState(false);
            }
            setShowPaneContext(false)
    };

    //for deleting text and task nodes
    const deleteNodes = (nodeID) => {
        const removingDeletedNode = reactFlowInstance?.getNodes()?.filter((el) => el.id !== nodeID)
        reactFlowInstance.setNodes(removingDeletedNode);
        dispatch(removingNodeInWorkspace(removingDeletedNode))
        if(contextNode.type !== NODE_TEXT){
            const getAlledges = reactFlowInstance?.getEdges();
            let sourceEdgeID = `t${taskNodeId}`;
            let foundEdges = getAlledges.filter(
                (data) =>
                    data?.id !== undefined &&
                    `${data.id.substring(0, data.id.indexOf("-"))}` === sourceEdgeID
            );
            //deleting edges of taget node if any are present
            let someArray = getAlledges?.filter(function (obj) {
                return !this.has(obj.id);
            }, new Set(foundEdges?.map((obj) => obj.id)));

            reactFlowInstance?.setEdges(someArray);
        }
        setWorkSpaceState(false);
        setOpenContext(false);
        setAnchorEl(false);
        setSearchParams({});
        setPanel(false);
        reactFlowWrapper.current.focus();
    };

    const handleDropdownClick = (event, item) => {
        if (item.id === 2) {
            setAnchorEl(anchorEl ? null : event.currentTarget);
        }
        //for deleting text nodes
        if (item.id === 3) {
            deleteNodes(textNodeId);
        }
        //for deleteing task nodes
        if (item.id === 6) {
            const getAlledges = reactFlowInstance?.getEdges();
            let sourceEdgeID = `s${taskNodeId}`;
            let foundEdges = getAlledges.filter(
                (data) =>
                    data?.id !== undefined &&
                    `s${data?.id?.match(/\d+$/)}` === sourceEdgeID  //NOSONAR
            );
            if (foundEdges.length > 0) {
                dispatch(
                    conformationPopUpState({
                        popupMessage: "deleteDependentNodeMessage",
                        popupTitle: "deleteDependentNodeTitle",
                        defaultButton: true,
                        showCancelButton: false,
                        closePopup: true,
                        delete: true,
                    })
                );
                setDeleteNodeConfirmation(true);
            } else {
                dispatch(
                    conformationPopUpState({
                        popupMessage: "DeleteNodeWarning",
                        popupTitle: "DeleteNodeTitle",
                        defaultButton: true,
                        closePopup: true,
                        delete: true
                    })
                );
                setDeleteNodeConfirmation(true);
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
                copyNode();
            }
            setOpenContext(false);
            setAnchorEl(false);
        }
        if (item.id === STATION_SELECTION || item.id === MULTI_SELECTION) {
            setAnchorEl(anchorEl ? null : event.currentTarget);
        }
    };

    //confirmation ok popup for deleting node
    const deletNodeConfirmation = () => {
        if (workSpaceSliceInfo.conformationPopUpState.closePopup === true) {
            return;
        } else {
            if (contextNode && contextNode?.id) {
                deleteNodes(contextNode.id);
            }
            displaySuccessSnackBar(t("taskDeleted"));
            setDeleteNodeConfirmation(false);
        }
    };
    //confirmation close popup for deleting node
    const deleteNodeConfirmationClose = () => {
        return;
    };
    //to detect movement in the pan or canvas
    const onPanMovement = () => {
        setOpenContext(false);
        setAnchorEl(null);
        setAddText(false)
    };

    //on double clicking the task and text node will able to edit the lable
    const openTextNode = (event, node) => {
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
    };
    //taks node text handler function
    const textNodeHandler = (e, data) => {
        if (
            !isViewerRole && !propsisProjectArchived &&
            !(isPublished && studyShortName === STUDY_MCP)
        ) {
            if (!outdatedPopup) {
                setWorkSpaceState(false);
            }
            let val = e.target.value.length;
            if (val < MAX_TEXT_LIMIT) {
                setNodeText(e.target.value.trim());
            }
        }
    };
    const headerChangeHandler = (label, val = "") => {
        setStudyOrStageLabel(label);
        setConfirmationDialog(true);
        if (val !== "") {
            setVersionValue(val);
        }
    };


    const undoUnsavedBindingConnections = (changeStudy) => {
        const initialEdges = workSpaceSliceInfo?.getInitialEdges;
        reactFlowInstance?.setEdges(initialEdges || []);
        if(changeStudy) {
            setUnsavedBindingRemoved(true)
        }
    };
    

    // handle Save confirmation Dialog  and save the workspace details
    const handleSaveConfirmation = () => {
        if (isDirty === true || isAggregatorPanelDirty === true || workSpaceSliceInfo.isWorkSpaceSavedOrNot === false) {
            setConfirmationDialog(false);
            setPanel(false);
            unSelectAllNodes();
            if (openDrawer === false && clicked.isDrawerClicked) {
                dispatch(setIsAggregatorPanelOpen(false));
                setOpenDrawer(true);
                dispatch(setSelectedNodeDetails({}));
                resetDefaults();
            } else if (openContext === false && clicked.isNodeRightClicked) {
                const selectedNode = nodes.find((e) => e.selected === true);
                setPositionAndOpenContextMenu(contextEvent, selectedNode);
                resetDefaults();
            } else if (clicked.isTextLabelClicked) {
                setAddText(true);
                resetDefaults();
            } else if (clicked.isNodeClicked) {
                if (navigationNode?.type === taskNodeTypes.text) {
                    setSearchParams({});
                } else if (navigationNode?.type === taskNodeTypes.integrator) {
                    dispatch(setIsAggregatorPanelOpen(false));
                    handleOpenIntregtorDrawer(navigationNode?.data);
                } else {
                    if (navigationNode && navigationNode?.id) {
                        setIsSelectedNode(navigationNode.id);
                    }
                    setSearchParams({
                        expand: navigationNode?.data?.label?.toLowerCase(),
                    });
                    handleOpenPanel();
                    dispatch(setSelectedNodeDetails(navigationNode));
                    dispatch(updateNavigationNodeDetails({}));
                    dispatch(setAggregatorPanelDirty(false));
                }
                resetDefaults();
            } else if (isAggregatorPanelOpen === false && clicked.isAggregatorPanel) {
                dispatch(setIsAggregatorPanelOpen(false));
                setSearchParams({
                    expand: navigationNode?.data?.label?.toLowerCase(),
                });
                resetDefaults();
                dispatch(updateNavigationNodeDetails({}));
            } else if (clicked.isStudyClicked) {
                let changeStudy = true
                undoUnsavedBindingConnections(changeStudy)
                setOpenDrawer(false);
            } else if (DROPDOWN_VERSION === studyOrStageLabel) {
                dispatch(setShowVersionPopup(versionValue));
                setPanel(false);
                setVersionValue();
                setWorkSpaceState(true);
            } else if (studyOrStageLabel === t("newVersion")) {
                dispatch(setSelectedDropdownVersion(versionValue));
                dispatch(setMajorVersion(versionValue));
                setPanel(false);
                setVersionValue();
                setWorkSpaceState(true);
            } else if (Object.keys(navigationNode).length > 0) {
                setSearchParams({
                    expand: navigationNode?.data?.label?.toLowerCase(),
                });
                dispatch(setSelectedNodeDetails(navigationNode));
                dispatch(updateNavigationNodeDetails({}));
            } else if (clicked.isPublishButtonClicked && publishButtonClicked === false) {
                dispatch(setPublishDialog(true));
            } else if(clicked.isDashboardButtonClicked) {
                setWorkSpaceState(true);
                Navigate(`/${ROUTECONTANT.ProjectLanding}/${urlProjectId}`);
                handleSaveClick();
                resetDefaults();
            }
        } else if (workSpaceSliceInfo?.saveDraftAggregator === true) {
            dispatch(setIsAggregatorPanelOpen(false));
            unSelectAllNodes();
            dispatch(setAggregatorPanelDirty(false));
            if (openDrawer === false && clicked.isDrawerClicked) {
                setOpenDrawer(true);
                resetDefaults();
                setPanel(false);
                unSelectAllNodes();
            } else if (openContext === false && clicked.isNodeRightClicked) {
                const selectedNode = nodes.find((e) => e.selected === true);
                setPositionAndOpenContextMenu(contextEvent, selectedNode);
                dispatch(setAggregatorPanelDirty(false));
                resetDefaults();
            } else if (clicked.isTextLabelClicked) {
                dispatch(setAggregatorPanelDirty(false));
                setAddText(true);
                resetDefaults();
            } else if (clicked.isNodeClicked) {
                if (navigationNode?.type === "text") {
                    setSearchParams({});
                } else {
                    if (navigationNode && navigationNode?.id) {
                        setIsSelectedNode(navigationNode.id);
                    }
                    setSearchParams({
                        expand: navigationNode?.data?.label?.toLowerCase(),
                    });
                    setTimeout(() => {
                        handleOpenPanel();
                    }, 100);
                    dispatch(updateNavigationNodeDetails({}));
                    dispatch(setAggregatorPanelDirty(false));

                }
                resetDefaults();
            } else if (clicked.isStudyClicked) {
                dispatch(setAggregatorPanelDirty(false));
                setSelection(index);
                handleStudyChange(study?.study_id);
                Navigate(
                    `/${ROUTECONTANT.WORKSPACE}/${urlProjectId}/${study?.short_name}/V${workSpaceSliceInfo?.majorVersion}`
                );
                resetDefaults();
            } else if (DROPDOWN_VERSION === studyOrStageLabel) {
                dispatch(setAggregatorPanelDirty(false));
                dispatch(setShowVersionPopup(versionValue));
                setPanel(false);
                setVersionValue();
            } else if (studyOrStageLabel === t("newVersion")) {
                dispatch(setAggregatorPanelDirty(false));
                dispatch(setSelectedDropdownVersion(versionValue));
                dispatch(setMajorVersion(versionValue));
                setPanel(false);
                setVersionValue();
            }
        } else {
            handleSaveClick();
            setSearchParams({});
            setPanel(false);
            unSelectAllNodes();
            if (studyOrStageLabel === STUDY) {
                setSelection(index);
                handleStudyChange(study.study_id);
                Navigate(
                    `/${ROUTECONTANT.WORKSPACE}/${urlProjectId}/${study?.short_name}/V${workSpaceSliceInfo?.majorVersion}`
                );
            }
            if (DROPDOWN_VERSION === studyOrStageLabel) {
                dispatch(setShowVersionPopup(versionValue));
                setPanel(false);
            }
            if (studyOrStageLabel === t("newVersion")) {
                dispatch(setSelectedDropdownVersion(versionValue));
                dispatch(setMajorVersion(versionValue));
                setPanel(false);
            }
        }
        if (workSpaceSliceInfo.projectIconClick) {
            Navigate(`/${ROUTECONTANT.PROJECT}`);
        }
        dispatch(setProjectIconClick(false));
        dispatch(setAggregatorPanelDirty(false));
        dispatch(setControlPanelDirty(false));
        setTimeout(() => {
            undoUnsavedBindingConnections();
        }, 100)
        dispatch(setIsAggregatorPanelOpen(false));
    };

    // handle cancel confirmation Dialog Close and refetch the workspace details
    const confirmationDialogClose = () => {
        setNewNodesFromResponse(false)
        setConfirmationDialog(false);
        dispatch(setProjectIconClick(false));
        resetDefaults();
    };

    function useCloseIfOutsideWindow(ref) {
        const NodeType = contextNode?.type !== NODE_TEXT;
        useEffect(() => {
            function handleClickOutside(event) {
                if (
                    ref.current &&
                    !ref.current.contains(event.target) &&
                    addText === true
                ) {
                    setAddText(false);
                }
                if (ref.current && !ref.current.contains(event.target) && !NodeType) {
                    let className = event?.target?.className?.split(" ")
                    let filteredClasses = className?.filter((data) => data === TEXT_NODE_FONT_SIZE)
                    if (filteredClasses?.length === 0) {
                        setAnchorEl(false);
                    }
                }
            }
            document.addEventListener("mousedown", handleClickOutside);
            return () => {
                document.removeEventListener("mousedown", handleClickOutside);
            };
        }, [ref, addText]);
    }

    /**
     * function to set confirmation modal to true
     */
    const handleConfirmationModal = () => {
        setConfirmationDialog(true);
    };

    /**
     * function to set confirmation modal to true when click of drawer
     */
    const displayConfirmationPopup = () => {
        if (isDirty === true || isAggregatorPanelDirty === true) {
            setConfirmationDialog(true);
            setClicked((prevState) => ({
                ...initialClickedData,
                isTextLabelClicked: !clicked.isTextLabelClicked,
            }));
        }
    };

    const createNodeConnectionForDatabinding = (sourceNodeId, count) => {
        //Creating node connections if user try to databind a node, edges will be created
        const allNodes = reactFlowInstance?.getNodes();
        const targetNode = allNodes?.find((node) => node.selected);

        if (!targetNode || !sourceNodeId) {
            return;
        }

        const targetNodeId = targetNode.id;
        const multipleNodesSelectedEdges = [];
        //if multiple node selected create multiple edges
        if (Array.isArray(sourceNodeId)) {
            for (const node of sourceNodeId) {
                const newEdgeObject = {
                    id: `t${targetNodeId}-s${node.id}`,
                    type: CUSTOM_EDGE,
                    count: count || 1,
                    source: node.id,
                    target: targetNodeId,
                    markerEnd: {
                        type: MarkerType.Arrow,
                        width: "20px",
                        color: theme.hv.palette.accent.acce1,
                        strokeWidth: "2px",
                        orient: "horizontal",
                    },
                };
                multipleNodesSelectedEdges.push(newEdgeObject);
            }

            reactFlowInstance?.addEdges(multipleNodesSelectedEdges);
            //If only single node create single edge
        } else {
            const newEdgeId = `t${targetNodeId}-s${sourceNodeId}`;
            const getAllEdges = reactFlowInstance?.getEdges();
            const existingEdge = getAllEdges?.find((edge) => edge.id === newEdgeId);

            if (existingEdge) {
                const updatedEdgeObject = {
                    id: existingEdge.id,
                    type: existingEdge.type,
                    count: existingEdge.count + 1,
                    source: existingEdge.source,
                    target: existingEdge.target,
                    markerEnd: existingEdge.markerEnd,
                };
                reactFlowInstance?.setEdges((edges) =>
                    edges.map((edge) =>
                        edge.id === newEdgeId ? updatedEdgeObject : edge
                    )
                );
            } else {
                const newEdgeObject = {
                    id: newEdgeId,
                    type: CUSTOM_EDGE,
                    count: count || 1,
                    source: sourceNodeId,
                    target: targetNodeId,
                    markerEnd: {
                        type: MarkerType.Arrow,
                        width: "20px",
                        color: theme.hv.palette.accent.acce1,
                        strokeWidth: "3px",
                        orient: "horizontal",
                    },
                };
                let NoCircularConnection = checkCircularConnection(newEdgeObject, getAllEdges)
                if (NoCircularConnection) {
                    reactFlowInstance?.addEdges(newEdgeObject)
                    setWorkSpaceState(false);
                    sessionStorage.setItem(CIRCULAR_CONNECTION, false)
                    setTimeout(() => {
                        sessionStorage.removeItem(CIRCULAR_CONNECTION)
                    }, 100);
                }
                else {
                    sessionStorage.setItem(CIRCULAR_CONNECTION, true)
                    displayErrorSnackBar(t("CircularReferenceDetected"))
                    setTimeout(() => {
                        sessionStorage.removeItem(CIRCULAR_CONNECTION)
                    }, 100);
                }
            }
        }
    };

    const deleteNodeConnections = (sourceNodeId) => {
        const allNodes = reactFlowInstance?.getNodes();
        const targetNodeId = allNodes?.find((node) => node?.selected)?.id;
        let allEdges = reactFlowInstance?.getEdges();
        //if nothing found return 
        if (!targetNodeId || !sourceNodeId) {
            return;
        }

        const deleteEdge = (edgeId, edgesArray) => {
            //find the specific edge
            const edgeIndex = edgesArray.findIndex((edge) => edge.id === edgeId);

            if (edgeIndex === -1) {
                return edgesArray;
            }
            //if edge found & count is less then 1 delete it else reduce count to -1
            const deletedEdge = edgesArray[edgeIndex];
            if (deletedEdge.count === 1) {
                edgesArray.splice(edgeIndex, 1);
            } else {
                edgesArray[edgeIndex] = { ...deletedEdge, count: deletedEdge.count - 1 };
            }
            allEdges = edgesArray
            return edgesArray;
        };

        // If multiple edges needed to be deleted
        if (Array.isArray(sourceNodeId)) {
            for (const edgeId of sourceNodeId) {
                allEdges = deleteEdge(`t${targetNodeId}-s${edgeId}`, allEdges);
            }
        } else {
            //if single edge has to be deleted
            allEdges = deleteEdge(`t${targetNodeId}-s${sourceNodeId}`, allEdges);
        }

        reactFlowInstance?.setEdges(allEdges);
        setWorkSpaceState(false);
    };

    const discardAllEdges = () => {
        //if discard draft find all the target edges and delete them all
        let allNodes = reactFlowInstance.getNodes()
        const targetNodeId = allNodes?.find((node) => node?.selected)?.id;
        const getAlledges = reactFlowInstance?.getEdges();
        let sourceEdgeID = `t${targetNodeId}`;
        let foundEdges = getAlledges.filter(
            (data) =>
                data?.id !== undefined &&
                `${data.id.substring(0, data.id.indexOf("-"))}` !== sourceEdgeID
        );
        dispatch(getInitialEdges(foundEdges));
        reactFlowInstance?.setEdges(foundEdges);
    };

    const handleEdgesOnEditDatabinding = (nodeName) => {
        const allNodes = reactFlowInstance?.getNodes();
        // checking if we are getting node name and delting the edge targeted to the given node if user try to edit the data binding
        if (nodeName) {
            const getAllEdges = reactFlowInstance?.getEdges();
            // saving all the edges before edit if user try to close the edit popup , previous edges will be saved
            if (getAllEdges && getAllEdges.length && getAllEdges.length > 0) {
                sessionStorage.setItem(
                    EDGES_ARRAY_AFTER_EDIT,
                    JSON.stringify(getAllEdges)
                );
            }

            const targetNodeId = allNodes?.find((e) => e?.selected === true)?.id;
            const sourceNode = allNodes?.filter(
                (node) => node.data.label === nodeName
            );
            let sourceNodeId = sourceNode[0]?.id;
            let edgeID = `t${targetNodeId}-s${sourceNodeId}`;
            const foundEdges = getAllEdges.filter((data) => data?.id !== edgeID);
            const deletedEdgeDetails = getAllEdges.filter(
                (data) => data?.id === edgeID
            );

            if (deletedEdgeDetails[0] && deletedEdgeDetails[0]?.count <= 1) {
                reactFlowInstance.setEdges(foundEdges);
            } else if (deletedEdgeDetails && deletedEdgeDetails[0]) {
                // finding the edge if count is more than 1 , -1 from it
                const newObj = {
                    id: deletedEdgeDetails[0]?.id,
                    type: deletedEdgeDetails[0]?.type,
                    count: +deletedEdgeDetails[0]?.count - 1,
                    source: deletedEdgeDetails[0]?.source,
                    target: deletedEdgeDetails[0]?.target,
                    markerEnd: deletedEdgeDetails[0]?.markerEnd,
                    isSaved: true,
                };
                reactFlowInstance?.setEdges((edges) =>
                    edges.map((edge) =>
                        edge.id === deletedEdgeDetails[0]?.id ? newObj : edge
                    )
                );
            }
        } else {
            //if user close the edit data binding popup, previously stored edges will be created
            const storedArray = sessionStorage.getItem(EDGES_ARRAY_AFTER_EDIT);
            if (storedArray) {
                reactFlowInstance?.setEdges(JSON.parse(storedArray));

                setTimeout(() => {
                    sessionStorage.removeItem(EDGES_ARRAY_AFTER_EDIT);
                }, 100);
            }
        }
    };

    const saveEdgesToSessionStorage = () => {
        const getAllEdges = reactFlowInstance?.getEdges();
        sessionStorage.setItem(SAVE_EDGES_ARRAY, JSON.stringify(getAllEdges));
    };

    const getEdgesArrayFromStorage = () => {
        const storedArray = sessionStorage.getItem(SAVE_EDGES_ARRAY);
        if (storedArray) {
            reactFlowInstance?.setEdges(JSON.parse(storedArray));
            setTimeout(() => {
                sessionStorage.removeItem(SAVE_EDGES_ARRAY);
            }, 100);
        }
    };

    const closAggregatorPanel = (value = false) => {
        if (isDirty || isAggregatorPanelDirty || (workSpaceSliceInfo?.saveDraftAggregator === true && !value)) {
            setConfirmationModalTrue();
        } else {
            dispatch(setIsAggregatorPanelOpen(false));
            setSearchParams({});
            setPanel(false)
        }
    };


    const unlinkDependency = () => {
        if (!propssaveButton) {
            handleSaveClick(deleteDependentNode);
        }
        else {
            deleteDependentNode();
        }
    };

    const deleteDependentNode = () => {
        deleteNode({
            variables: {
                workspaceid: currentWorkspaceId,
                taskinstanceid: contextNode?.id
            }
        }).then((res) => {
            if (res?.data) {
                let newEdges = res?.data.fn_delete_node_with_binding[0]?.workspace_jsonb.edges
                let newNodeData = res?.data.fn_delete_node_with_binding[0]?.workspace_jsonb.nodes
                const newData = newNodeData.map((element) => ({
                    ...element,
                    data: {
                        ...element.data,
                        textNodeHandler,
                        reactFlowInstance,
                        setTaskNodeText,
                        setTaskNodeId,
                        setTaskNodeStatus,
                        setSaveButton: setWorkSpaceState,
                    },
                }));
                reactFlowInstance.setNodes(newData);
                reactFlowInstance.setEdges(newEdges);
                setPanel(false);
                unSelectAllNodes();
                displaySuccessSnackBar(t("taskDeleted"));
            }
        })
    };

    const getArresterAliasNames = gql`
        query getArresterAliasNames {
          ${generateQuery(selectedNode, allNodes)}
        }`;

    const [arresterAliasName] = useLazyQuery(getArresterAliasNames, { fetchPolicy: 'no-cache' });

    const isAliasNameUnique = async () => {
        if (AC_DC_ARRESTOR_TASKIDS.includes(selectedNode?.data?.taskId)) {
            let aliasNames = [];
            let selectedNodeAliasName = selectedNodeDetails?.Input?.initInputValues?.AliasName?.value?.toString().toLowerCase().trim();
            aliasNames.push(selectedNodeAliasName);

            const res = await arresterAliasName();
            if (res.data) {
                for (const key in res?.data) {
                    const pkey = res.data[key];
                    let aliasName = pkey[0]?.alias_name;
                    aliasNames.push(aliasName?.toString().toLowerCase().trim());
                }
            }
            if (aliasNames.filter(i => i === selectedNodeAliasName).length > 1)
                return true;
        }
        return false;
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
        reactFlowInstance.setNodes(allNodes)
        setTimeout(() => {
            handleSaveClick()
        }, 100);
    }


    const tagStationToNodes = (stationData) => {

        const selectedContextNodeID = [contextNode.id]

        if (contextNode.type === MULTI_SELECTION) {
            setNewNodesWithStationTagged(allSelectedNodes,stationData)
        }

        else if (contextNode.data.station !== stationData.station_shortname) {
            setNewNodesWithStationTagged(selectedContextNodeID,stationData)
        }
    }

    const closeContextPopup = () => {
        dispatch(setOpenOutdatedContextPopup(false));
      }

    const onSelectionContextMenu = (e,nodes) => {
        setSingleNodeSelectionRubberband([])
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
        }if(!isGatorOrTextNode){
            setDropDownOpen(true)
            setcontextNode({ type: MULTI_SELECTION });
            setPosition({ x: e.clientX, y: e.clientY });
            setOpenContext(true);
        }
    }


    return {
        reactFlowWrapper,
        addTextNode,
        nodes,
        edges,
        onNodesChange,
        onEdgesChange,
        setReactFlowInstance,
        nodeTypes,
        edgeTypes,
        proOptions,
        addText,
        setAddText,
        openDrawer,
        setOpenDrawer,
        handleOpenDrawer,
        onDragOver,
        onDrop,
        unSelectAllNodes,
        handleSaveClick,
        keydownHandler,
        panel,
        setPanel,
        handleOpenPanel,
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
        textNodeHandler,
        headerChangeHandler,
        openConfirmationDialog,
        setConfirmationDialog,
        handleSaveConfirmation,
        confirmationDialogClose,
        setStudy,
        selection,
        setSelection,
        setIndex,
        taskNodeStatus,
        useCloseIfOutsideWindow,
        paneContextHandler,
        contextNode,
        setDeleteNodeConfirmation,
        deleteNodeConfirmation,
        deletNodeConfirmation,
        deleteNodeConfirmationClose,
        setTempStage,
        copyNode,
        handleConfirmationModal,
        isDirty,
        displayConfirmationPopup,
        dataBindingNodes,
        setDataBindingNodes,
        setShowPaneContext,
        setClicked,
        setContextEvent,
        initialClickedData,
        openIntregtorDrawer,
        setOpenIntregtorDrawer,
        handleOpenIntregtorDrawer,
        selectedInegratorBtnData,
        isAggregatorPanelOpen,
        studyShortName,
        closAggregatorPanel,
        onNodeDragStart,
        setNewNodesFromResponse,
        setTaskNodeStatus,
        displaySuccessSnackBar,
        unlinkDependency,
        propsisProjectArchived,
        isPublished,
        studyFlag,
        setStudyFlag,
        setStudyId,
        studyId,
        selectedStudies,
        propssaveButton,
        selectedStudyIndex,
        setSearchParams,
        currentWorkspace,
        searchParams,
        selectedNode,
        setWorkSpaceState,
        reactFlowInstance,
        workspaceloading,
        onDiscardChangesAndRefreshClick,
        updatedAt,
        setUpdatedAt,
        isAggregatorPanelDirty,
        taskNodeTypes,
        isViewerRole,
        isAliasNameUnique,
        saveApiStatus,
        dropDownOpen,
        setDropDownOpen,
        setDropDownOpenHeader,
        dropDownOpenHeader,
        tagStationToNodes,
        closeContextPopup,
        openOutdatedContextPopup,
        onSelectionContextMenu,
        allSelectedNodes,
        singleNodeSelectionRubberband,
        addText,
        isContextOutdated
    };
};

export default useWorkSpaceCanvas;

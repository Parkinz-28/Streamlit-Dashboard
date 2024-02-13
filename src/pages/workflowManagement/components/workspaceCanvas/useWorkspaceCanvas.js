import { useState, useRef, useCallback, useEffect } from "react";
import { useEdgesState, useNodesState } from "reactflow";
import { useParams } from "react-router-dom";
import { useMutation } from "@apollo/client";
import { useSelector, useDispatch, batch } from "react-redux";
import { MarkerType } from "reactflow";
import { useTheme } from "@mui/styles";

import TaskNode from "../workspaceNodes/taskNode/TaskNode";
import AggIntNodes from "../workspaceNodes/AggIntNodes/AggIntNodes";
import planeTextNode from "../workspaceNodes/planeTextNode/planeTextNode";
import { taskNodeTypes, taskExecutionStatus } from "@core/enums";
import { UPDATE_WORKSPACE } from "@core/services/dataService/workSpace/mutations";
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
  MMT_TASKID,
  CUSTOM_EDGE,
  STUDY_MCP,
  LEFT,
  AGGREGATOR,
  INTEGRATOR,
  BIND_TASK,
  TEXT_NODE_FONT_SIZE,
  EDGES_ARRAY_AFTER_EDIT,
  SAVE_EDGES_ARRAY,
  DRAG_DROP,
  STAGE, 
  STUDY
} from "@core/constants";
import {
  checkCopiedNodeStatus,
  setControlPanelStatus,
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
  setSaveDraftAggregator,
  handleSaveFunc,
  saveEdgesInStorage,
  getEdgesFromStorage,
  setCopiedNodeCurrentStatus,
} from "@pages/workflowManagement/useWorkspaceManagementSlice";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import ROUTECONTANT from "@core/routeConstants";
import CustomEdge from "../workspaceEdges/customEdge";
import { NumberRegex } from "@core/utilities/regex";
import { arresterTaskIdExists } from "@core/utilities/arresterTableUtilities";
import useSnackBarService from "@core/utilities/useSnackBarService";

const nodeTypes = {
  text: planeTextNode,
  task: TaskNode,
  aggregator: AggIntNodes,
  integrator: AggIntNodes,
};

const edgeTypes = {
  customEdge: CustomEdge,
};
const useWorkspaceCanvas = (props) => {
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const reactFlowWrapper = useRef(null);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [study, setStudy] = useState();
  const [nodes, setNodes, onNodesChange] = useNodesState(
    props.currentWorkspace.nodes
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    props.currentWorkspace.edges
  );
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [addText, setAddText] = useState(false);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [panel, setPanel] = useState(false);
  const [updateWorkSpace] = useMutation(UPDATE_WORKSPACE);
  const [nodeText, setNodeText] = useState("");
  const [textNodeId, setTextNodeId] = useState("");
  const [fontSize, setFontSize] = useState("");
  const { urlProjectId, studyShortName, projectStage } = useParams();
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
  const [isDirty, setIsDirty] = useState(false);
  const [dataBindingNodes, setDataBindingNodes] = useState(
    props?.currentWorkspace?.workspace_jsonb?.nodes
  );
  const [selectedStudyIndex, setSelectedStudyIndex] = useState(-1);
  const [navigationNode, setNavigationNode] = useState();
  const [versionValue, setVersionValue] = useState();
  const Navigate = useNavigate();
  const openPopper = Boolean(anchorEl);
  const popperId = openPopper ? SIMPLE_POPPER : undefined;
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );

  const [contextEvent, setContextEvent] = useState();
  const [isSelectedNode, setIsSelectedNode] = useState("");
  const [isAggregatorPanelOpen, setAggregatorPanel] = useState(false);

  const initialClickedData = {
    isDrawerClicked: false,
    isTextLabelClicked: false,
    isStageClicked: false,
    isNodeClicked: false,
    isStudyClicked: false,
    isNodeRightClicked: false,
    isIntregtorClick: false,
    isAggregatorPanel: false,
  };
  const [clicked, setClicked] = useState(initialClickedData);
  const [openIntregtorDrawer, setOpenIntregtorDrawer] = useState(false);
  const [selectedInegratorBtnData, setSelectedInegratorBtnData] = useState({});
  const [nodesBeforeDrag,setNodesBeforeDrag] = useState()
  const isLoggingOutInfo = useSelector((appSlice) => appSlice.appPrivileges.isLoggingOut)
  const theme = useTheme();

  useEffect(() => {
    if (!panel) {
      sessionStorage.removeItem(EDGES_ARRAY_AFTER_EDIT)
      sessionStorage.removeItem(SAVE_EDGES_ARRAY)
    }
    if (!isLoggingOutInfo) {
      if (isDirty || !workSpaceSliceInfo.isWorkSpaceSavedOrNot) {
        window.addEventListener("beforeunload", handleLeavePage);
      }

      return () => {
        window.removeEventListener("beforeunload", handleLeavePage);
      };
    }
  }, [isDirty, workSpaceSliceInfo.isWorkSpaceSavedOrNot, isLoggingOutInfo,panel]);

  // function to check for dirty and display popup when user tries to refresh page
  const handleLeavePage = (e) => {
    const confirmationMessage = t("WorkspaceDirtyWarningMsg");
    e.returnValue = confirmationMessage;
    return confirmationMessage;
  };
  useEffect(() => {
    if (
      workSpaceSliceInfo.projectIconClick &&
      !workSpaceSliceInfo.isWorkSpaceSavedOrNot
    ) {
      setConfirmationDialog(true);
    }
    if (workSpaceSliceInfo.projectIconClick) {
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
      !props.isProjectArchived &&
      !(props.isPublished && studyShortName === STUDY_MCP)
    ) {
      if (event?.ctrlKey && event?.key?.toLowerCase() === "s") {
        event.preventDefault();
        reactFlowWrapper.current.focus();
        if (openConfirmationDialog) {
          handleSaveConfirmation();
          setConfirmationDialog(false);
        }
        if (props.saveButton === true && isDirty === true) {
          setTimeout(() => {
            workSpaceSliceInfo.saveDraftFunction();
          }, 10);
        } else {
          if (!props.saveButton) {
            handleSaveClick();
          }
        }
      }
    }
  };

  useEffect(() => {
    if (props.projectId && !props.validProjectIDs?.includes(urlProjectId)) {
      Navigate(`/${ROUTECONTANT.NOTFOUND}`);
    }
  }, [props.projectId, urlProjectId]);

  useEffect(() => {
    if (props.searchParams?.get("expand")) {
      const sourceStudyId =
        props?.currentWorkspace?.workspace_jsonb?.nodes?.find((item) => {
          return (
            props.searchParams?.get("expand").toLowerCase().trim() ===
            item?.data?.label?.toLowerCase().trim()
          );
        });
      if (sourceStudyId) {
        setSelectedInegratorBtnData(sourceStudyId?.data);
      }
    }
    if (props.selectedStudies !== undefined) {
      const study = props.selectedStudies?.study.find(
        (e) => studyShortName.toUpperCase() === e.short_name
      );
      const isValidStudy =
        props.selectedStudies?.project[0]?.selected_studies?.includes(
          study?.study_id
        );
      isValidStudy && setSelectedStudyIndex(study?.study_id);
      if (!isValidStudy) {
        Navigate(`/${ROUTECONTANT.NOTFOUND}`);
      }
    }
  }, [
    props.selectedStudies,
    studyShortName,
    props.searchParams.get("expand"),
    props.currentWorkspace,
    selectedStudyIndex,
  ]);

  useEffect(() => {
    let selectedNodeData =
      reactFlowInstance
        ?.getNodes()
        ?.find(
          (e) =>
            e?.data?.label?.toLowerCase() ===
            props.searchParams?.get("expand")?.toLowerCase()
        ) ||
      props.currentWorkspace?.workspace_jsonb?.nodes?.find(
        (e) =>
          e?.data?.label?.toLowerCase()?.trim() ===
          props.searchParams?.get("expand")?.toLowerCase()
      );
    let nodeHighlightArray =
      reactFlowInstance
        ?.getNodes()
        ?.map((e) =>
          e?.data?.label?.toLowerCase() ===
            props.searchParams?.get("expand")?.toLowerCase()
            ? { ...e, selected: true }
            : { ...e, selected: false }
        ) ||
      props.currentWorkspace?.workspace_jsonb?.nodes?.map((e) =>
        e?.data?.label?.toLowerCase()?.trim() ===
          props.searchParams?.get("expand")?.toLowerCase()
          ? { ...e, selected: true }
          : { ...e, selected: false }
      );
    if (selectedNodeData?.type === AGGREGATOR[0]) {
      setAggregatorPanel(true);
      setOpenIntregtorDrawer(false);
    }
    if (
      selectedNodeData === undefined &&
      props.currentWorkspace?.workspace_jsonb?.nodes.length > 0
    ) {
      props.setSearchParams({});
    }
    if (selectedNodeData?.type === INTEGRATOR[0]) {
      setOpenIntregtorDrawer(true);
      setAggregatorPanel(false);
    }
    if (
      selectedNodeData !== undefined &&
      selectedNodeData?.type === BIND_TASK &&
      (props.currentWorkspace?.workspace_jsonb?.nodes?.length > 0 || reactFlowInstance?.getNodes()?.length > 0)
    ) {
      setPanel(true);
      reactFlowInstance?.setNodes(nodeHighlightArray);
      props.nodeSelection(selectedNodeData);
      reactFlowInstance?.setViewport({
        x: -selectedNodeData.position.x + window.innerWidth / 2,
        y: -selectedNodeData.position.y + window.innerHeight / 5,
        zoom: 1,
      });
    }
  }, [
    props.currentWorkspace,
    props.searchParams.get("expand"),
    selectedStudyIndex,
  ]);

  /**
   * function to set modal and panel to true when isDirty is true
   */
  const setConfirmationModalTrue = () => {
    setConfirmationDialog(true);
    setPanel(true);
  };

  const escFunction = (event) => {
    if (event.key === ESCAPE) {
      if (isDirty === true) {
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
      dispatch(setControlPanelStatus(false));
    }
  }, [isDirty]);

  useEffect(() => {
    if (reactFlowInstance && props.currentWorkspace.workspace_jsonb) {
      const allTaskNodes = JSON.parse(
        JSON.stringify({ ...props.currentWorkspace.workspace_jsonb })
      );

      batch(() => {
        dispatch(setCanvasInstance(reactFlowInstance));
        dispatch(removeUnsavedEdges(undoUnsavedBindingConnections));
        dispatch(saveButton(props?.setSaveButton));
        dispatch(setTaskNodeFunc(setTaskNodeStatus));
        dispatch(createEdgesFunction(createNodeConnectionForDatabinding));
        dispatch(deleteEdgesFunction(deleteNodeConnections));
        dispatch(discardDraftFunction(discardAllEdges));
        dispatch(handleEdgesOnEdit(handleEdgesOnEditDatabinding));
        dispatch(handleSaveFunc(handleSaveClick));
        dispatch(saveEdgesInStorage(saveEdgesToSessionStorage));
        dispatch(getEdgesFromStorage(getEdgesArrayFromStorage));
      });

      setnextNodeId(allTaskNodes.nextNodeId);

      const addCustom = allTaskNodes.nodes.map((element) => ({
        ...element,
        data: {
          ...element.data,
          textNodeHandler,
          setTaskNodeText,
          setTaskNodeId,
          setTaskNodeStatus,
          isProjectArchived: props.isProjectArchived,
          isPublished:props.isPublished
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
    }
  }, [props.currentWorkspace.workspace_jsonb, reactFlowInstance]);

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
              fontSize,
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
              workspaceId: props.currentWorkspace.workspaceId,
              setTaskNodeText,
              taskNodeText,
              setSaveButton: props.setSaveButton,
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
        if (!props.saveButton) {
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
  useEffect(() => {
    if (taskNodeStatus) {
      let tempBindData = nodes;
      let dataNodesId = nodes?.findIndex(
        (item) =>
          item.id ==
          taskNodeStatus?.task_instance_execution[0]?.task_instance_id
      );
      if (dataNodesId !== -1) {
        tempBindData[dataNodesId].execution_status =
          taskNodeStatus?.task_instance_execution[0]?.execution_status;
        tempBindData[dataNodesId].data.current_status =
          taskNodeStatus?.task_instance_execution[0]?.execution_status;
        setDataBindingNodes(tempBindData);
      }
    }
  }, [taskNodeStatus, panel]);

  const addTextNode = (event) => {
    event.preventDefault();
    if (isDirty === true) {
      setConfirmationModalTrue();
    } else if (workSpaceSliceInfo?.saveDraftAggregator === true) {
      setConfirmationModalTrue();
      setPanel(false);
    } else {
      setPanel(false);
      setOpenIntregtorDrawer(false);
      setAggregatorPanel(false);
      props.setSearchParams({});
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
          width:300,
          height:28,
          data: {
            textValue: "",
            textNodeHandler,
            fontSize: SMALL,
            setFontSize,
          },
        };

       const checkOverLapping =  checkOverlapping(newNode,DRAG_DROP)

       if(!checkOverLapping){
        reactFlowInstance.addNodes(newNode);
        setNodeText("");
        setFontSize("");
        props.setSaveButton(false);
        setnextNodeId(nextNodeId + 1);
       }
       setAddText(false);
      }
      setTextNodeId(nodeId);
    }
  };

  const unSelectAllNodes = () => {
    props.setSearchParams({});
    reactFlowInstance.setNodes(
      reactFlowInstance.getNodes().map((value, index) => {
        value.selected = false;
        return value;
      })
    );
  };
  const handleOpenDrawer = () => {
    if (isDirty === true) {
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
      setAggregatorPanel(false);
      setOpenDrawer(true);
      unSelectAllNodes();
      setPanel(false);
      setOpenIntregtorDrawer(false);
      props.setSearchParams({});
      props.nodeSelection(null);
    }
  };

  const handleOpenIntregtorDrawer = (data) => {
    props.setSearchParams({});
    if (openIntregtorDrawer === false) {
      setOpenIntregtorDrawer(true);
      setSelectedInegratorBtnData(data);
      unSelectAllNodes();
      setOpenDrawer(false);
      setPanel(false);
      setClicked((prevState) => ({
        ...initialClickedData,
        isIntregtorClick: true,
      }));
      props.setSearchParams({ expand: data?.label.toLowerCase() });
    } else {
      setOpenIntregtorDrawer(false);
      props.setSearchParams({});
    }
  };

  const openControlPanelClick = (event, node) => {
    event.stopPropagation();
    if (isDirty === true && isSelectedNode != node.id) {
      let nodeHighlightArray = reactFlowInstance
        ?.getNodes()
        ?.map((e) =>
          e?.data?.label?.toLowerCase() === props.searchParams?.get("expand")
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
        setNavigationNode(selectedNode);
      }
    } else if (workSpaceSliceInfo?.saveDraftAggregator === true) {
      let nodeHighlightArray = reactFlowInstance
        ?.getNodes()
        ?.map((e) =>
          e?.data?.label?.toLowerCase() === props.searchParams?.get("expand")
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
        setNavigationNode(selectedNode);
      }
    } else {
      if (node.type !== taskNodeTypes.text) {
        if(node && node?.id){
          setIsSelectedNode(node.id);
        }
        props.setSearchParams({ expand: node?.data?.label.toLowerCase() });
        props.nodeSelection(node);
      }
      if (node.type === taskNodeTypes.text) {
        event.preventDefault();
        event.stopPropagation();
        setPanel(false);
        return;
      } else if (
        node.type === taskNodeTypes.Aggregator &&
        studyShortName === STUDY_MCP
      ) {
        event.preventDefault();
        event.stopPropagation();
        setPanel(false);
        setOpenDrawer(false);
        setAggregatorPanel(!isAggregatorPanelOpen);
        setOpenIntregtorDrawer(false);
        unSelectAllNodes();
        return;
      } else if (node.type === taskNodeTypes.integrator) {
        event.preventDefault();
        event.stopPropagation();
        setAggregatorPanel(false);
        handleOpenIntregtorDrawer(node?.data);
        return;
      } else {
        event.preventDefault();
        setOpenDrawer(false);
        setOpenIntregtorDrawer(false);
        handleOpenPanel();
        setAggregatorPanel(false);
      }
    }
  };

  const proOptions = {
    hideAttribution: true,
  };

  const handlePanelMovement = () => {
    if(panel && !isDirty){
      setPanel(false);
    }
    if (workSpaceSliceInfo.isControlPanelChangesSaved === true) {
      let nodeHighlightArray = reactFlowInstance
        ?.getNodes()
        ?.map((e) =>
          e?.data?.label?.toLowerCase() === props.searchParams?.get("expand")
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
          e?.data?.label?.toLowerCase() === props.searchParams?.get("expand")
            ? { ...e, selected: true }
            : { ...e, selected: false }
        );
      reactFlowInstance.setNodes(nodeHighlightArray);
      setConfirmationModalTrue();
    }
    if (workSpaceSliceInfo.isControlPanelChangesSaved === false) {
      props.setSearchParams({});
    }
  };

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = DROP_EFFECT;
  }, []);


  const onNodeDrag = useCallback(
    (event,node) => {
      event.preventDefault();
      props.setSaveButton(false);
      setOpenContext(false);
      setAnchorEl(null);
      handlePanelMovement();
      checkOverlapping(node)
    },
    [workSpaceSliceInfo.isControlPanelChangesSaved,reactFlowInstance,nodesBeforeDrag]
  );
  
  const onNodeDragStart = (evt, node) => {
    setNodesBeforeDrag(reactFlowInstance?.getNodes())
  };

  //PREVENT OVERLAPPING OF NODES LOGIC
  const checkOverlapping = (draggedNode,dragDrop) => {
    const allNodes = reactFlowInstance?.getNodes();
    // Check for overlap with other nodes
    const overlappingNode = allNodes.find((n) => {
      if (n.id === draggedNode.id) {
        // Skip checking against itself
        return false;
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

    if(dragDrop ===DRAG_DROP && overlappingNode){
      return true;
    }
     if (overlappingNode && !dragDrop) {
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
    });

    let maxValOFNode = Math.max.apply(Math, nodeLabelNumber); // getting max value for the specifc node type
    let maxValOfAllNodes = Math.max.apply(Math, allNodesLabelNumber); // getting max value for the all node types


    nodes.forEach((nodeData) => {
      //here i am comparing if the new label is not already present in the canvas and check if there task name are same
      if (nodeData.data.label === data?.task_name) {
        counter = maxValOfAllNodes === -Infinity ? 1 : maxValOfAllNodes + 1;
      }
      if (
        nodeData.data.label === `${data?.task_name} ${counter}`
      ) {
        counter = maxValOFNode === -Infinity ? maxValOfAllNodes+1  : maxValOFNode + 1;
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

    newNode = {
      id: nodeId,
      type:
        data?.task_type === INTEGRATOR[1]
          ? taskNodeTypes.integrator
          : data?.task_type === AGGREGATOR[1]
            ? taskNodeTypes.aggregator
            : taskNodeTypes.task,
      position,
      width:60,
      height:60,
      data: {
        label: `${data?.task_name} ${counter === 0 ? "" : counter}`,
        id: nodeId,
        taskId: data?.task_id,
        description: data?.description,
        taskName: data?.task_name,
        study_resource_group_id: data?.study_resource_group_id,
        study_id: data?.source_study_id,
        taskType: data?.task_type,
        version: data?.version,
        workspaceId: props.currentWorkspace.workspaceId,
        setTaskNodeStatus,
      },
    };

    const overlappingDetected = checkOverlapping(newNode,DRAG_DROP)
    if(!overlappingDetected){
      reactFlowInstance.addNodes(newNode);
      props.setSaveButton(false);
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
    onSave((nodes, edges, viewport) => {
      updateWorkspaceData(
        props?.currentWorkspace?.workspaceId || workSpaceSliceInfo.workSpaceId,
        nodes,
        edges,
        viewport,
        onSuccess
      );
      dispatch(setSaveDraftAggregator(false));
      props.setSaveButton(false);
    });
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
          stageName: props.stage,
          study_id: props.studyId,
          nodes: nodes,
          edges: edges,
          viewport: viewport,
          nextNodeId: nextNodeId,
        },
      },
    })
      .then((res) => {
        //setting nodes again to remove copidFrom from the existing nodes on canvas

        let newNodeData =
          res?.data?.fun_insert_task_instance[0]?.workspace_jsonb?.nodes;
        const newData = newNodeData.map((element) => ({
          ...element,
          data: {
            ...element.data,
            textNodeHandler,
            setTaskNodeText,
            setTaskNodeId,
            setTaskNodeStatus,
            setSaveButton: props.setSaveButton,
          },
        }));
        reactFlowInstance.setNodes(newData);
        displaySuccessSnackBar(t("WorkspaceSuccessMsg"));
        props.setSaveButton(true);
        if (!onSuccess) return;
        onSuccess();
      })
      .catch((error) => {
        displayErrorSnackBar(t("WorkspaceFailedMsg"));
        props.setSaveButton(false);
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
      if (isDirty) {
        setConfirmationModalTrue();
        setClicked((prevState) => ({
          ...initialClickedData,
          isNodeRightClicked: true,
        }));
      } else {
        setPositionAndOpenContextMenu(e, node);
      }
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
    let lastTwoChars ="";
    //for getting the last number from the end of the string of task node label
    const getNumberFromLabel = (label, array) => {
      if(label !== null)
      {
        lastTwoChars = label?.toString()?.trim().substring(label?.length-2,label?.length);
      }
      lastNumber = lastTwoChars.match(/[1-9][0-9]*/);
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
    let copiedNodeLable = copiedNodeDetails?.data?.label?.toString()?.trim();
    let lastNumCopiedNode = copiedNodeLable.substring(copiedNodeLable.length-2,copiedNodeLable.length);
    let labelWithNoNumber = copiedNodeLable.substring(0,copiedNodeLable.length-2)+lastNumCopiedNode.replace(
      NumberRegex,
      ""
    );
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
      width:60,
      height:60,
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
          copiedNodeDetails.data.taskId != MMT_TASKID &&
            !arresterTaskIdExists(
              copiedNodeDetails?.data?.study_resource_group_id
            )
            ? taskExecutionStatus.New
            : copiedNodeDetails.data.current_status,
      },
    };

    const checkOverLapping =  checkOverlapping(newNode,DRAG_DROP)
    if (!checkOverLapping) {
      reactFlowInstance.addNodes(newNode);
      setShowPaneContext(false);
      setnextNodeId(nextNodeId + 1);
      props.setSaveButton(false);

      //COPY EDGES FOR DATABINDING IF COPIED NODE HAVE BINDINGS AND EDGES
      const getAllEdges = reactFlowInstance?.getEdges();
      const edgeDetails = `t${copiedNodeDetails?.id}`;
      const newEdgesCreated = [];
      let newEdgesArrayObj = [];
      getAllEdges.forEach((data) => {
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
      const initialEdges = workSpaceSliceInfo.getInitialEdges;
      newEdgesArrayObj = [...initialEdges, ...newEdgesCreated];
      dispatch(getInitialEdges(newEdgesArrayObj));
      dispatch(checkCopiedNodeStatus(COPIEDNOTSAVED));
    }
  };

  //Copy a text node from the context menu
  const copyTextNode = (event) => {
    let nodeId = nextNodeId?.toString();
    const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
    const position = reactFlowInstance.project({
      x: event.clientX - 60- reactFlowBounds.left,
      y: event.clientY - 130 - reactFlowBounds.top,
    });
    setFontSize(copiedNodeDetails.data.fontSize);
    const newNode = {
      id: nodeId,
      type: taskNodeTypes.text,
      position,
      width:300,
      height:28,
      data: {
        textValue: copiedNodeDetails.data.textValue,
        textNodeHandler,
        fontSize: copiedNodeDetails.data.fontSize,
        setFontSize,
      },
    };

    const checkOverLapping =  checkOverlapping(newNode,DRAG_DROP)

    if(!checkOverLapping){
      reactFlowInstance.addNodes(newNode);
      props.setSaveButton(false);
      setnextNodeId(nextNodeId + 1);
      setAddText(false);
      setTextNodeId(nodeId);
    }
  };

  //for deleting text and task nodes
  const deleteNodes = (nodeID) => {
    reactFlowInstance.setNodes((nds) => nds.filter((el) => el.id !== nodeID));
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

    props.setSaveButton(false);
    setOpenContext(false);
    setAnchorEl(false);
    props.setSearchParams({});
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
          `s${data?.id?.match(/\d+$/)}` === sourceEdgeID //NOSONAR
      );
      if (foundEdges.length > 0) {
        dispatch(
          conformationPopUpState({
            popupMessage: "deleteDependencyMessage",
            popupTitle: "deleteDependencyTitle",
            defaultButton: true,
            showCancelButton: true,
            closePopup: true,
          })
        );
        setDeleteNodeConfirmation(true);
        //
      } else {
        dispatch(
          conformationPopUpState({
            popupMessage: "DeleteNodeWarning",
            popupTitle: "Confirmation",
            defaultButton: false,
          })
        );
        setDeleteNodeConfirmation(true);
      }
      reactFlowWrapper.current.focus();
    }
    //copying the text node and task node
    if (item.id === 1 || item.id === 4) {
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
  };

  //confirmation ok popup for deleting node
  const deletNodeConfirmation = () => {
    if (workSpaceSliceInfo.conformationPopUpState.closePopup === true) {
      return;
    } else {
      deleteNodes(taskNodeId);
      displaySuccessSnackBar(t("taskDeleted"));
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
      !props.isProjectArchived &&
      !(props.isPublished && studyShortName === STUDY_MCP)
    ) {
      props.setSaveButton(false);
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

  const undoUnsavedBindingConnections = () => {
    const initialEdges = workSpaceSliceInfo?.getInitialEdges;
    reactFlowInstance.setEdges(initialEdges);
  };

  // handle Save confirmation Dialog  and save the workspace details
  const handleSaveConfirmation = () => {
    if (isDirty === true) {
      setConfirmationDialog(false);
      setPanel(false);
      unSelectAllNodes();
      if (openDrawer === false && clicked.isDrawerClicked) {
        setOpenDrawer(true);
        resetDefaults();
      } else if (openContext === false && clicked.isNodeRightClicked) {
        const selectedNode = nodes.find((e) => e.selected === true);
        setPositionAndOpenContextMenu(contextEvent, selectedNode);
        resetDefaults();
      } else if (clicked.isTextLabelClicked) {
        setAddText(true);
        resetDefaults();
      } else if (clicked.isStageClicked) {
        props.setStage(stageData);
        props.setSaveButton(true);
        props.setStudyFlag(!props.studyFlag);
        Navigate(
          `/${ROUTECONTANT.WORKSPACE}/${urlProjectId}/${stageData}/${studyShortName}/V${workSpaceSliceInfo?.majorVersion}`
        );
        resetDefaults();
      } else if (clicked.isNodeClicked) {
        if (navigationNode?.type === taskNodeTypes.text) {
          props.setSearchParams({});
        } else if (navigationNode?.type === taskNodeTypes.integrator) {
          setAggregatorPanel(false);
          handleOpenIntregtorDrawer(navigationNode?.data);
        } else {
          if(navigationNode && navigationNode?.id){
            setIsSelectedNode(navigationNode.id);
          }
          props.setSearchParams({
            expand: navigationNode?.data?.label?.toLowerCase(),
          });
          handleOpenPanel();
        }
        resetDefaults();
      } else if (isAggregatorPanelOpen === false && clicked.isAggregatorPanel) {
        setAggregatorPanel(true);
        props.setSearchParams({
          expand: navigationNode?.data?.label?.toLowerCase(),
        });
        resetDefaults();
      } else if (clicked.isStudyClicked) {
        setSelection(index);
        Navigate(
          `/${ROUTECONTANT.WORKSPACE}/${urlProjectId}/${projectStage}/${study?.short_name}/V${workSpaceSliceInfo?.majorVersion}`
        );
        resetDefaults();
      } else if (DROPDOWN_VERSION === studyOrStageLabel) {
        dispatch(setShowVersionPopup(versionValue));
        setPanel(false);
        setVersionValue();
        props.setSaveButton(true);
      } else if (studyOrStageLabel === t("newVersion")) {
        dispatch(setSelectedDropdownVersion(versionValue));
        dispatch(setMajorVersion(versionValue));
        setPanel(false);
        setVersionValue();
        props.setSaveButton(true);
      }
    } else if (workSpaceSliceInfo?.saveDraftAggregator === true) {
      setAggregatorPanel(false);
      unSelectAllNodes();
      dispatch(setSaveDraftAggregator(false));
      if (openDrawer === false && clicked.isDrawerClicked) {
        setOpenDrawer(true);
        resetDefaults();
        setPanel(false);
        unSelectAllNodes();
      } else if (openContext === false && clicked.isNodeRightClicked) {
        const selectedNode = nodes.find((e) => e.selected === true);
        setPositionAndOpenContextMenu(contextEvent, selectedNode);
        dispatch(setSaveDraftAggregator(false));
        resetDefaults();
      } else if (clicked.isTextLabelClicked) {
        dispatch(setSaveDraftAggregator(false));
        setAddText(true);
        resetDefaults();
      } else if (clicked.isStageClicked) {
        dispatch(setSaveDraftAggregator(false));
        props.setStage(stageData);
        props.setSaveButton(true);
        Navigate(
          `/${ROUTECONTANT.WORKSPACE}/${urlProjectId}/${stageData}/${studyShortName}/V${workSpaceSliceInfo?.majorVersion}`
        );
        resetDefaults();
      } else if (clicked.isNodeClicked) {
        if (navigationNode?.type === "text") {
          props.setSearchParams({});
        } else {
          if(navigationNode && navigationNode?.id){
            setIsSelectedNode(navigationNode.id);
          }
          props.setSearchParams({
            expand: navigationNode?.data?.label?.toLowerCase(),
          });
          setTimeout(() => {
            handleOpenPanel();
          }, 100);
        }
        dispatch(setSaveDraftAggregator(false));
        resetDefaults();
      } else if (clicked.isStudyClicked) {
        dispatch(setSaveDraftAggregator(false));
        setSelection(index);
        props.setStudyId(study?.study_id);
        Navigate(
          `/${ROUTECONTANT.WORKSPACE}/${urlProjectId}/${projectStage}/${study?.short_name}/V${workSpaceSliceInfo?.majorVersion}`
        );
        resetDefaults();
      } else if (DROPDOWN_VERSION === studyOrStageLabel) {
        dispatch(setSaveDraftAggregator(false));
        dispatch(setShowVersionPopup(versionValue));
        setPanel(false);
        setVersionValue();
      } else if (studyOrStageLabel === t("newVersion")) {
        dispatch(setSaveDraftAggregator(false));
        dispatch(setSelectedDropdownVersion(versionValue));
        dispatch(setMajorVersion(versionValue));
        setPanel(false);
        setVersionValue();
      }
    } else {
      handleSaveClick();
      props.setSearchParams({});
      setPanel(false);
      unSelectAllNodes();
      if (studyOrStageLabel === STAGE) {
        props.setStage(stageData);
        resetDefaults();
        setConfirmationDialog(false);
      }
      if (studyOrStageLabel === STUDY) {
        setSelection(index);
        props.setStudyId(study.study_id);
        Navigate(
          `/${ROUTECONTANT.WORKSPACE}/${urlProjectId}/${projectStage}/${study?.short_name}/V${workSpaceSliceInfo?.majorVersion}`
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
    setIsDirty(false);
    dispatch(setControlPanelStatus(false));
    dispatch(setSaveDraftAggregator(false));
    setTimeout(()=> {
      undoUnsavedBindingConnections();
    },100)
  };

  // handle cancel confirmation Dialog Close and refetch the workspace details
  const confirmationDialogClose = () => {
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
    if (isDirty === true) {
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
        reactFlowInstance?.addEdges(newEdgeObject);
      }
    }

    props.setSaveButton(false);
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
    props.setSaveButton(false);
  };

  const discardAllEdges = (id) => {
    //if discard draft find all the target edges and delete them all
    const getAlledges = reactFlowInstance?.getEdges();
    let sourceEdgeID = `t${id}`;
    let foundEdges = getAlledges.filter(
      (data) =>
        data?.id !== undefined &&
        `${data.id.substring(0, data.id.indexOf("-"))}` !== sourceEdgeID
    );
    dispatch(getInitialEdges(foundEdges));
    reactFlowInstance?.setEdges(foundEdges);
    setTimeout(() => {
      handleSaveClick();
    }, 100);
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
    if (workSpaceSliceInfo?.saveDraftAggregator === true && !value) {
      setConfirmationModalTrue();
    } else {
      setAggregatorPanel(false);
      props.setSearchParams({});
    }
  };

  const openAggregatorPanel = (node) => {
    setOpenIntregtorDrawer(false);
    if (isDirty === true) {
      setConfirmationModalTrue();
      setClicked((prevState) => ({
        ...initialClickedData,
        isAggregatorPanel: true,
      }));
      if (node) {
        const selectedNode = nodes.find((i) => node.id === i.id);
        setNavigationNode(selectedNode);
      }
    } else if (openDrawer) {
      setOpenDrawer(false);
      setAggregatorPanel(!isAggregatorPanelOpen);
      props.setSearchParams({ expand: node?.data?.label?.toLowerCase() });
    } else if (workSpaceSliceInfo.isControlPanelChangesSaved === false) {
      props.setSearchParams({});
      setAggregatorPanel(true);
      props.setSearchParams({ expand: node?.data?.label?.toLowerCase() });
      setPanel(false);
    } else if (panel) {
      setPanel(!panel);
      unSelectAllNodes();
      props.nodeSelection(null);
    } else {
      setAggregatorPanel(true);
      props.setSearchParams({ expand: node?.data?.label?.toLowerCase() });
    }
  };

  const creteDynamicAggIntNodes = (position, label) => {
    props.setSaveButton(false);
    const getAllNodes = reactFlowInstance.getNodes();
    let nodePosition = {};
    //setting left most position of node
    if (position === "left") {
      let leftmostNode = null;
      let leftmostX = Infinity;

      getAllNodes.forEach((node) => {
        if (node.type === taskNodeTypes.text && node.position.x < leftmostX) {
          leftmostX = node.position.x;
          leftmostNode = node;
        }
      });

      if (leftmostNode) {
        nodePosition = {
          x: leftmostNode.position.x - 90,
          y: leftmostNode.position.y,
        };
      }
    }
    //setting right most position of node
    else if (position === "right") {
      let rightmostNode = null;
      let rightmostX = Infinity;

      if (getAllNodes.length > 0) {
        getAllNodes.forEach((node, i) => {
          if (i === 0) {
            rightmostX = node.position.x;
            rightmostNode = node;
          } else if (
            node.type === taskNodeTypes.text &&
            node.position.x > rightmostX
          ) {
            rightmostX = node.position.x;
            rightmostNode = node;
          }
        });

        if (rightmostNode) {
          nodePosition = {
            x: rightmostNode.position.x + 90,
            y: rightmostNode.position.y,
          };
        }
      } else {
        nodePosition = {
          x: 500,
          y: 90,
        };
      }
    }

    setnextNodeId(nextNodeId + 1);
    let nodeId = nextNodeId?.toString();
    let newNode = {
      id: nodeId,
      type: taskNodeTypes.intAggNode,
      position: nodePosition,
      data: {
        workspaceId: props.currentWorkspace.workspaceId,
        label: label,
        agrInteNode: position === LEFT ? true : false,
      },
    };
    reactFlowInstance.addNodes(newNode);
    props.setSaveButton(false);
  };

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
    setIsDirty,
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
    creteDynamicAggIntNodes,
    isAggregatorPanelOpen,
    openAggregatorPanel,
    studyShortName,
    closAggregatorPanel,
    onNodeDragStart
  };
};

export default useWorkspaceCanvas;

import { useState, useRef, useCallback, useEffect } from "react";
import TaskNode from "../workspaceNodes/taskNode/TaskNode";
import planeTextNode from "../workspaceNodes/planeTextNode/planeTextNode";
import { useEdgesState, useNodesState } from "reactflow";
import { taskNodeTypes } from "../../../../core/enums";
import { CREATE_WORKSPACE, UPDATE_WORKSPACE } from "../../../../core/services/dataService/workSpace/mutations";
import { useParams } from "react-router-dom";
import { useMutation } from "@apollo/client";
import { SUCCESS, ERROR, CLICK_AWAY } from "../../../../core/constants";
import { useTranslation } from 'react-i18next';


const nodeTypes = {
  text: planeTextNode,
  task: TaskNode,
};

const useWorkspaceCanvas = (props) => {
  const reactFlowWrapper = useRef(null);

  const [nodes, setNodes, onNodesChange] = useNodesState(props.currentWorkspace.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(props.currentWorkspace.edges);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [addText, setAddText] = useState(false);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [panel, setPanel] = useState(false);
  const [createWorkSpace] = useMutation(CREATE_WORKSPACE);
  const [updateWorkSpace] = useMutation(UPDATE_WORKSPACE);
  const [nodeText, setNodeText] = useState("");
  const [textNodeId, setTextNodeId] = useState("");
  const [fontSize, setFontSize] = useState("");
  const { urlProjectId, urlProjectStage } = useParams();
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState("default");
  const [snackMessage, setSnackMessage] = useState("");
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [openContext, setOpenContext] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
  const openPopper = Boolean(anchorEl);
  const popperId = openPopper ? "simple-popper" : undefined;
  const { t } = useTranslation();
  const [saveButton, setSaveButton] = useState(true);

  const keydownHandler = (event) => {
    let charCode = String.fromCharCode(event.which).toLowerCase();
    if ((event.ctrlKey || event.metaKey) && charCode === 's' && !saveButton) {
      event.preventDefault();
      handleSaveClick();
    }
  };

  useEffect(() => {
    if (reactFlowInstance && props.currentWorkspace.workspace_jsonb) {
      onRestore(JSON.parse(JSON.stringify({ ...props.currentWorkspace.workspace_jsonb })));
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
  }, [nodeText, textNodeId, setNodes, fontSize]);

  const getId = () => `${reactFlowInstance.getNodes().length + 1}`;

  const addTextNode = (
    (event) => {
      event.preventDefault();
      setPanel(false);
      let nodeId = getId(props.currentWorkspace.workspace_jsonb.nodes.length);
      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();

      // check if the dropped element is valid
      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - 85 - reactFlowBounds.top,
      });

      const newNode = {
        id: nodeId,
        type: taskNodeTypes.text,
        position,
        data: {
          textValue: "",
          textNodeHandler,
          fontSize: "small",
          setFontSize,
        },
      };
      setSaveButton(false);
      if (addText) {
        reactFlowInstance.addNodes(newNode);
        setAddText(false);
        setNodeText("")
        setFontSize("")
      }
      setTextNodeId(nodeId);
    });

  const unSelectAllNodes = () => {
    reactFlowInstance.setNodes(reactFlowInstance.getNodes().map((value, index) => {
      value.selected = false;
      return value;
    }));
  }
  const handleOpenDrawer = () => {
    setOpenDrawer(true);
    unSelectAllNodes();
    setPanel(false);
    props.nodeSelection(null);
  };

  const openControlPanelClick = (event, node) => {

    if (node.type === taskNodeTypes.text) {
      event.preventDefault();
      event.stopPropagation();
      return

    } else {
      props.nodeSelection(node);
      setOpenDrawer(false);
      handleOpenPanel();
    }
  };


  const proOptions = {
    hideAttribution: true,
  };

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    setSaveButton(false);
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onNodeDrag = useCallback((event) => {
    event.preventDefault();
    setSaveButton(false);
    setOpenContext(false)
    setAnchorEl(null)
  }, []);

  const onDrop = (
    (event) => {
      event.preventDefault();

      let nodeId = getId(props.currentWorkspace.workspace_jsonb.nodes.length);
      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const data = JSON.parse(event.dataTransfer.getData("application/reactflow"));

      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - 85 - reactFlowBounds.top,
      });


      const allNodes = reactFlowInstance.getNodes()
      let count = 0


      allNodes.map((n) => {
        if (data.task_name === n.data.groupName) {
          count = count + 1
        }
      })

      const newNode = {
        id: nodeId,
        type: taskNodeTypes.task,
        position,
        data: { label: `${data?.task_name} ${count === 0 ? "" : count}`, id: nodeId, taskId: data?.task_id, description: data?.description, groupName: data?.task_name },
      };
      setSaveButton(false);
      reactFlowInstance.addNodes(newNode);
    })

  const onRestore = ((flow) => {
    const restoreFlow = async () => {
      if (flow) {
        const { x = 0, y = 0, zoom = 1 } = flow.viewport ? flow.viewport : { x: 0, y: 0, zoom: 1 };
        setNodes(flow.nodes || []);
        setEdges(flow.edges || []);
        reactFlowInstance.setViewport({ x, y, zoom });
      }
    };
    restoreFlow();
  });


  const onSave = useCallback((handleSaveCallback) => {
    if (reactFlowInstance) {
      const flow = reactFlowInstance.toObject();
      if (handleSaveCallback)
        handleSaveCallback(flow.nodes, flow.edges, flow.viewport);
    }
  }, [reactFlowInstance])

  const handleSaveClick = (onSuccess) => {
    onSave((nodes, edges, viewport) => {
      if (!props?.currentWorkspace?.workspace_id) {
        createWorkSpace({
          variables: {
            objects: {
              study_id: props.studyId,
              stage_name: props.stage,
              project_id: urlProjectId
            }
          }
        }).then(res => {
          var workspace = { ...props.currentWorkspace };
          workspace.workspace_id = res.data.insert_workspace.returning[0].workspace_id;
          props.setCurrentWorkspace(workspace);
          updateWorkspaceData(res.data.insert_workspace.returning[0].workspace_id, nodes, edges, viewport);
        }).catch(error => {
          setVariant(ERROR);
          setSnackMessage(t("WorkspaceFailedMsg"));
          setOpenSnack(true);
        });
      } else {
        updateWorkspaceData(props?.currentWorkspace?.workspace_id, nodes, edges, viewport, onSuccess);
        setSaveButton(true);
      }
    });
  };

  const updateWorkspaceData = (workSpaceId, nodes, edges, viewport, onSuccess) => {
    updateWorkSpace({
      variables: {
        "workspaceid": workSpaceId,
        "workspacejson": {
          "project_id": urlProjectId,
          "workspaceId": workSpaceId,
          "stageName": props.stage,
          "study_id": props.studyId,
          "nodes": nodes,
          "edges": edges,
          "viewport": viewport
        },
      },
    }).then(res => {
      setVariant(SUCCESS);
      setSnackMessage(t("WorkspaceSuccessMsg"));
      setOpenSnack(true);
    }).catch(error => {
      setVariant(ERROR);
      setSnackMessage(t("WorkspaceFailedMsg"));
      setOpenSnack(true);
    });
  };

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };
  /**
   * Handling the bottom drawer for show zoom in out control in UI
   */
  const handleOpenPanel = () => {
    setPanel(true);
  };

  //on opening context menu previous states will be saved to the state
  const contextHandler = (e, node) => {
    if (node.type === "text") {
      e.preventDefault()
      setPosition({ x: e.clientX, y: e.clientY })
      setOpenContext(true)
      setAnchorEl(null)
      setTextNodeId(node.id)
      setFontSize(node.data.fontSize)
      setNodeText(node.data.textValue)
    }
  }

  const handleDropdownClick = (event, item) => {
    if (item.id === 2) {
      setAnchorEl(anchorEl ? null : event.currentTarget);
    }
  };

  const onPanMovement = () => {
    setOpenContext(false)
    setAnchorEl(null)
  }


  const openTextNode = (event, node) => {
    if (node.type === taskNodeTypes.text) {
      event.preventDefault()
      const nodeId = node.id;
      setTextNodeId(nodeId);
      setNodeText(node.data.textValue);
      setFontSize(node.data.fontSize)
    }
  }

  const textNodeHandler = (e, data) => {
    setNodeText(e.target.value)
    setSaveButton(false)
  }

  const handleDataBinding = () => {
    setOpenDataBindingDialog(true);
  }

  return {
    reactFlowWrapper,
    addTextNode,
    nodes,
    edges,
    onNodesChange,
    setReactFlowInstance,
    nodeTypes,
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
    openSnack,
    setOpenSnack,
    variant,
    setVariant,
    snackMessage,
    setSnackMessage,
    handleSnackClose,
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
    saveButton,
    onNodeDrag,
    onPanMovement,
    openTextNode,
    setSaveButton,
    textNodeHandler,
    handleDataBinding,
    setOpenDataBindingDialog,
    openDataBindingDialog
  };
};

export default useWorkspaceCanvas;

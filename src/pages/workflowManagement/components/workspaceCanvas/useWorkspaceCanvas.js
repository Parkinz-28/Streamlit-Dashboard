import { useState, useRef, useCallback, useEffect } from "react";
import TaskNode from "../workspaceNodes/taskNode/TaskNode";
import planeTextNode from "../workspaceNodes/planeTextNode/planeTextNode";
import { useEdgesState, useNodesState } from "reactflow";
import { taskNodeTypes } from "../../../../core/enums";
import { CREATE_WORKSPACE, UPDATE_WORKSPACE } from "../../../../core/services/dataService/workSpace/mutations";
import { useParams } from "react-router-dom";
import { useMutation } from "@apollo/client";
import { SUCCESS, ERROR, CLICK_AWAY, ESCAPE } from "../../../../core/constants";
import { useTranslation } from 'react-i18next';


const nodeTypes = {
  text: planeTextNode,
  task: TaskNode,
};

const useWorkspaceCanvas = (props) => {
  const reactFlowWrapper = useRef(null);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [study, setStudy] = useState();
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
  const [selection, setSelection] = useState(0);
  const [index, setIndex] = useState(0);
  const [taskNodeText, setTaskNodeText] = useState("");
  const [taskNodeId, setTaskNodeId] = useState("");
  const [reverseValue, setReverseValue] = useState(false);

  const openPopper = Boolean(anchorEl);
  const popperId = openPopper ? "simple-popper" : undefined;
  const { t } = useTranslation();

  const keydownHandler = (event) => {
    let charCode = String.fromCharCode(event.which).toLowerCase();
    if ((event.ctrlKey || event.metaKey) && charCode === 's' && !props.saveButton) {
      event.preventDefault();
      handleSaveClick();
    }
  };
  const escFunction = useCallback((event) => {
    if (event.key === ESCAPE) {
      setOpenDrawer(false);
      setPanel(false)
    }
  }, []);

  useEffect(() => {

    if (reactFlowInstance && props.currentWorkspace.workspace_jsonb) {
      const allTaskNodes = JSON.parse(JSON.stringify({ ...props.currentWorkspace.workspace_jsonb }))

      const addCustom = allTaskNodes.nodes.map(
        element =>
        (
          { ...element, data: { ...element.data, setTaskNodeText, setTaskNodeId } })
      )

      const newWorkSpaceObj = {
        edges: allTaskNodes.edges,
        nodes: addCustom,
        project_id: allTaskNodes.project_id,
        stageName: allTaskNodes.stageName,
        study_id: allTaskNodes.study_id,
        viewport: allTaskNodes.viewport,
        workspaceId: allTaskNodes.workspaceId,
      }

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
  }, [escFunction])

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
              description: node.data.description,
              taskName: node.data.taskName,
              id: node.id,
              label: taskNodeText,
              taskId: node.data.taskId,
              setTaskNodeText,
              findDuplicate,
              reverseValue,
              taskNodeText,
              setReverseValue,
              setSaveButton: props.setSaveButton,
              removeAllWhiteSpace
            },
          };
        })
      );
    }
  }, [taskNodeId, taskNodeText, setNodes, reverseValue]);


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
      if (addText) {
        reactFlowInstance.addNodes(newNode);
        setAddText(false);
        setNodeText("")
        setFontSize("")
        props.setSaveButton(false);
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
    event.stopPropagation();
    props.nodeSelection(node);

    if (node.type === taskNodeTypes.text) {
      event.preventDefault();
      event.stopPropagation();
      return

    } else {
      event.preventDefault();
      setOpenDrawer(false);
      handleOpenPanel();
    }
  };


  const proOptions = {
    hideAttribution: true,
  };

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    props.setSaveButton(false);
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onNodeDrag = useCallback((event) => {
    event.preventDefault();
    props.setSaveButton(false);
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
        if (data.task_name === n.data.taskName) {
          count = count + 1
        }
      })

      const newNode = {
        id: nodeId,
        type: taskNodeTypes.task,
        position,
        data: { label: `${data?.task_name} ${count === 0 ? "" : count}`, id: nodeId, taskId: data?.task_id, description: data?.description, taskName: data?.task_name },
      };
      props.setSaveButton(false);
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
        props.setSaveButton(true);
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

  const handleDropdownClick = (event, item, node) => {
    if (item.id === 2) {
      setAnchorEl(anchorEl ? null : event.currentTarget);
    }
    if (item.id === 3) {
      let deleteNodeId = ""
      if (taskNodeId !== "") {
        deleteNodeId = taskNodeId
      } if (textNodeId !== "") {
        deleteNodeId = textNodeId
      }
      if (deleteNodeId !== "") {
        reactFlowInstance.setNodes((nds) => nds.filter((el) => el.id !== deleteNodeId))
      }

      props.setSaveButton(false)
      setOpenContext(false)
      setAnchorEl(false)
    }
  };

  const onPanMovement = () => {
    setOpenContext(false)
    setAnchorEl(null)
  }


  const openTextNode = (event, node) => {
    event.preventDefault()
    event.stopPropagation()
    if (node.type === taskNodeTypes.text) {
      event.preventDefault()
      event.stopPropagation()
      const nodeId = node.id;
      setTextNodeId(nodeId);
      setNodeText(node.data.textValue);
      setFontSize(node.data.fontSize)
    }

    if (node.type === taskNodeTypes.task) {
      event.preventDefault()
      event.stopPropagation()
      setTaskNodeId(node.id)
      setTaskNodeText(node.data.label);
      setReverseValue(false)
    }
    else return
  }

  const textNodeHandler = (e, data) => {
    setNodeText(e.target.value)
    props.setSaveButton(false)
  }
  const studyOrStageChange = () => {
    setConfirmationDialog(true);
  }

  // handle Save confirmation Dialog  and save the workspace details
  const handleSaveConfirmation = () => {
    handleSaveClick();
    setSelection(index);
    if (study?.study_id) {
      props.setStudyId(study.study_id);
    }
    props.setStudyFlag(!props.studyFlag)
  }
  // handle cancel confirmation Dialog Close and refetch the workspace details
  const confirmationDialogClose = () => {
    props.setSaveButton(true)
    setSelection(index);
    props.setStudyId(study.study_id);
    if (study?.study_id) {
      props.setStudyId(study.study_id);
    }
    props.setStudyFlag(!props.studyFlag)
  }

  const findDuplicate = () => {
    let getInitalNodes = reactFlowInstance.getNodes()
    let filteredTaskNodes = getInitalNodes.filter((node) => node.type === "task")
    let initialNodeArr = filteredTaskNodes.map((item) => item.data.label.toLowerCase());
    let isDuplicate = initialNodeArr.some(function (item, idx) {
      return initialNodeArr.indexOf(item) != idx
    });

    if (isDuplicate) {
      setReverseValue(true)
      setVariant(ERROR);
      setSnackMessage(t("NameAlreadyTaken"));
      setOpenSnack(true);
    } else {
      setReverseValue(false)
    }
  }


  function useCloseIfOutsideWindow(ref) {
    useEffect(() => {

      function handleClickOutside(event) {
        if (ref.current && !ref.current.contains(event.target) && addText === true) {
          setAddText(false)
        }
      }
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, [ref, addText]);
  }

  const removeAllWhiteSpace = () => {
    if (taskNodeText !== "") {
      setTaskNodeText(taskNodeText.replace(/  +/g, ' ').trim());
      setTimeout(() => {
        findDuplicate();
      }, 100);
    }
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
    onNodeDrag,
    onPanMovement,
    openTextNode,
    textNodeHandler,
    studyOrStageChange,
    openConfirmationDialog,
    setConfirmationDialog,
    handleSaveConfirmation,
    confirmationDialogClose,
    setStudy,
    selection,
    setSelection,
    setIndex,
    useCloseIfOutsideWindow
  };
};

export default useWorkspaceCanvas;

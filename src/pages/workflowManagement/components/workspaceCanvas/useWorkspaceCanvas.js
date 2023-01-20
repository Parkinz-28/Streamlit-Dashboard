import { useState, useRef, useCallback, useEffect } from "react";
import TaskNode from "../workspaceNodes/taskNode/TaskNode";
import TextNode from "../workspaceNodes/planeTextNode/planeTextNode";
import { useEdgesState, useNodesState, useReactFlow } from "reactflow";
import { taskNodeTypes } from "../../../../core/enums";
import { CREATE_WORKSPACE, UPDATE_WORKSPACE } from "../../../../core/services/dataService/workSpace/mutations";
import { useSearchParams } from 'react-router-dom'
import { useMutation } from "@apollo/client";

const nodeTypes = {
  text: TextNode,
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
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (reactFlowInstance && props.currentWorkspace.workspace_jsonb){
      onRestore(JSON.parse(JSON.stringify({...props.currentWorkspace.workspace_jsonb})));
    }
  }, [props.currentWorkspace.workspace_jsonb, reactFlowInstance]);

  const getId = () => `${reactFlowInstance.getNodes().length + 1}`;

  const onRightClick = (
    (event) => {
      event.preventDefault();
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
        data: { id: nodeId },
      };

      if (addText) {
        reactFlowInstance.addNodes(newNode);
        setAddText(false);
      }
    }
    
  );


  const unSelectAllNodes = () => {
    reactFlowInstance.setNodes(reactFlowInstance.getNodes().map((value, index) => {
      value.selected = false;
      return value;
    }));
  }

  const handleOpenDrawer = () => {
    setOpenDrawer(true);
    unSelectAllNodes();
    props.nodeSelection(null);
  };

  const onNodeDelete = useCallback((event) => {
    event.preventDefault();
  }, []);

  const proOptions = {
    hideAttribution: true,
  };

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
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

      const newNode = {
        id: nodeId,
        type: taskNodeTypes.task,
        position,
        data: { label: data?.task_name, id: nodeId, taskId: data?.task_id },
      };
      reactFlowInstance.addNodes(newNode);
    }
   
  );

  const onRestore = ((flow) => {
    const restoreFlow = async () => {
      if (flow) {
        const { x = 0, y = 0, zoom = 1 } = flow.viewport ? flow.viewport :{ x:0, y:0, zoom:1 };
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


  const handleSaveClick = () => {
    onSave((nodes, edges, viewport) => {
      if (!props?.currentWorkspace?.workspace_id) {
        createWorkSpace({
          variables: {
            objects: {
              study_id: props.studyId,
              stage_name: props.stage.data,
              project_id: searchParams.get("projectId")
            }
          }
        }).then(res => {
          var workspace = { ...props.currentWorkspace };
          workspace.workspace_id = res.data.insert_workspace.returning[0];
          props.setCurrentWorkspace(workspace);
          updateWorkspaceData(res.data.insert_workspace.returning[0].workspace_id, nodes, edges, viewport);
          console.log(res);
        }).catch(error => {
          console.log(error);
        });
      } else {
        updateWorkspaceData(props?.currentWorkspace?.workspace_id, nodes, edges, viewport);
      }
    });
  }


  const updateWorkspaceData = (workSpaceId, nodes, edges, viewport) => {
    updateWorkSpace({
      variables: {
        "workspaceid": workSpaceId,
        "workspacejson": {
          "project_id": searchParams.get("projectId"),
          "workspaceId": workSpaceId,
          "stageName": props.stage.data,
          "study_id": props.studyId,
          "nodes": nodes,
          "edges": edges,
          "viewport": viewport
        }
      }
    }).then(res => {
     
      console.log(res);
    }).catch(error => {
      console.log(error);
    });
  }

  /**
   * Handling the bottom drawer for show zoom in out control in UI
   */
  const handleOpenPanel = () => {
    setPanel(true);
  }

  return {
    reactFlowWrapper,
    onRightClick,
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
    panel,
    setPanel,
    handleOpenPanel
  };
};

export default useWorkspaceCanvas;

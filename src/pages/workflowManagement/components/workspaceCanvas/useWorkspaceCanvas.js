import { useState, useRef, useCallback } from "react";
import TaskNode from "../workspaceNodes/taskNode/TaskNode";
import TextNode from "../workspaceNodes/planeTextNode/planeTextNode";
import { useNodesState } from "reactflow";
import { TEXTNODE, TEXT_NODE } from "../../../../core/constants";

const nodeTypes = {
  taskNode: TaskNode,
  textNode: TextNode,
};

let id = 0;
const getId = () => `node_${id++}`;

const useWorkspaceCanvas = (props) => {
  const reactFlowWrapper = useRef(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(props.intialNode);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [addText, setAddText] = useState(false);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [studyId, setStudyId] = useState(null);

  const onRightClick = useCallback(
    (event) => {
      event.preventDefault();

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const type = TEXT_NODE;

      if (typeof type === "undefined" || !type) {
        return;
      }
      // check if the dropped element is valid
      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - 85 - reactFlowBounds.top,
      });
      const newNode = {
        id: getId(),
        type,
        position,
        data: { label: TEXTNODE, id: getId() },
      };

      if (addText == true) {
        setNodes((nds) => nds.concat(newNode));
        setAddText(false);
      }
    },
    [reactFlowInstance, addText]
  );

  const handleOpenDrawer = () => {
    setOpenDrawer(true);
    props.nodeSelection(null);
  };

  const onNodeDelete = useCallback((event) => {
    event.preventDefault();
  }, []);

  const proOptions = {
    hideAttribution: true,
  };

  return {
    reactFlowWrapper,
    onRightClick,
    nodes,
    onNodesChange,
    setReactFlowInstance,
    nodeTypes,
    proOptions,
    addText,
    setAddText,
    openDrawer,
    setOpenDrawer,
    studyId,
    setStudyId,
    handleOpenDrawer,
  };
};

export default useWorkspaceCanvas;

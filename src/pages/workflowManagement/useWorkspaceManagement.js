import { useState } from "react";
import { taskNodeStates } from "../../core/enums.js";

const useWorkspaceManagement = (props) => {
  const [node, setNode] = useState(null);
  const initialNodes = [
    {
      id: "1",
      position: { x: 100, y: 250 },
      data: {
        label: "Tune rpn",
        taskState:taskNodeStates.NotExecuted
      },
      type: "taskNode",
      sourcePosition: "right",
    },
    {
      id: "2",
      position: { x: 300, y: 250 },
      data: {
        label: "Cable",
        taskState:taskNodeStates.Executed
      },
      type: "taskNode",
      sourcePosition: "right"
    }
  ];

  const handleNodeSelection = (node) => {
    setNode(node);
  }

  return {
    initialNodes, node, handleNodeSelection
  };
};

export default useWorkspaceManagement;

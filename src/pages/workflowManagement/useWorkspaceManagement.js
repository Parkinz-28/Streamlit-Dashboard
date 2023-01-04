import { ICONS } from "../../assets/icons/icons.js";
import { taskNodeStates } from "../../core/enums.js";

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useWorkspaceManagement = (props) => {
 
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

  return {
    initialNodes,
  };
};

export default useWorkspaceManagement;

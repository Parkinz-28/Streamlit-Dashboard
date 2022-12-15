import {ICONS} from "../../assets/icons/icons.js";

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useWorkspaceManagement = () => {
	
	const initialNodes = [
		{
		  id: "1",
		  position: { x: 100, y: 250 },
		  data: { label: "Tune rpn", icon: ICONS.UNION },
		  type: "taskNode",
		  sourcePosition: "right",
		}
	  ];

	return { initialNodes}
};


export default useWorkspaceManagement;
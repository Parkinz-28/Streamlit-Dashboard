

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useProjectView = () => {

    const unPinnningProject = () =>{
        alert("This will unpin the project")
    }

    const pinningProject = () => {
        alert("This will pin the project")
    }

    const goToExpertGroup = () => {
        alert("This will take you to Expert Group Workspace")
    }

    const goToTender = () => {
        alert("This will take you to Tender Workspace")
    }

    const goToExecution = () => {
        alert("This will take you to Execution Workspace")
    }

	return { unPinnningProject, pinningProject, goToExpertGroup, goToTender, goToExecution }
};


export default useProjectView;
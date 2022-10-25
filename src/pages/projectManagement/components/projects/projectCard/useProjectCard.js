
// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useProjectCard = () => {

    const unPinnningProject = (data) =>{
        alert(`This will unpin the ${data.project_name} project`)
    }

    const pinningProject = (data) => {
        alert(`This will pin the ${data.project_name} project`)
    }

    const goToExpertGroup = (data) => {
        alert(`This will take you to Expert Group of ${data.project_name}`)
    }

    const goToTender = (data) => {
        alert(`This will take you to Tender Workspace of ${data.project_name}`)
    }

    const goToExecution = (data) => {
        alert(`This will take you to Execution Workspace of ${data.project_name}`)
    }

	return { unPinnningProject, pinningProject, goToExpertGroup, goToTender, goToExecution }
};


export default useProjectCard;
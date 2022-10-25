// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useProjectCard = () => {
  /**
   * Displaying popup for unpinning
   */
  const unPinnningProject = (data) => {
    alert(`This will unpin the ${data.project_name} project`);
  };

  /**
   * Displaying popup for pinning
   */
  const pinningProject = (data) => {
    alert(`This will pin the ${data.project_name} project`);
  };

  /**
   * Displaying expert group popup
   */
  const goToExpertGroup = (data) => {
    alert(`This will take you to Expert Group of ${data.project_name}`);
  };

  /**
   * Displaying tender group popup
   */
  const goToTender = (data) => {
    alert(`This will take you to Tender Workspace of ${data.project_name}`);
  };

  /**
   * Displaying goToExecution popup
   */
  const goToExecution = (data) => {
    alert(`This will take you to Execution Workspace of ${data.project_name}`);
  };

  return {
    unPinnningProject,
    pinningProject,
    goToExpertGroup,
    goToTender,
    goToExecution,
  };
};

export default useProjectCard;

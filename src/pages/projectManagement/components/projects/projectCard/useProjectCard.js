import { useState, useRef } from "react";
import { INFO, MEMBER } from "../../../../../core/constants";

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
   * State displaying popper Menu,  
   */
  const [ open, setOpen ] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);

  const openPanel = (item, data) => {

     /**
   *  to get the context menu unique id for popper placement
   */
    const ancho = document.getElementById(`${data.project_name}-children-container`)
    setOpen([item.id]);
    setAnchorEl(item.id === INFO || item.id === MEMBER ? ancho : null);
  }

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

  const moreOptions = (data) => {
    alert(`More options Clicked ${data.project_name}`)
  }  
  return {
    unPinnningProject,
    pinningProject,
    goToExpertGroup,
    goToTender,
    goToExecution,
    open, setOpen,
    openPanel,
    anchorEl, setAnchorEl
  };
};

export default useProjectCard;

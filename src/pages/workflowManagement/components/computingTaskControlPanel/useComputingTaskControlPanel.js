import { useEffect, useState } from "react";

const useComputingTaskControlPanel = (props) => {

  const [displayPanel, setDisplayPanel] = useState(false);
  const [panelToggle, setPanelToggle] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [open, setOpen] = useState(false);
  const [calutating, setCalutating] = useState(false);


    useEffect(() => {
        if (props.node) {
            setDisplayPanel(true);
        } else {
            setDisplayPanel(false);
      }
    }, [props]);
    
  /**
   * 
   * @param {*} event 
   * Click event to handle expand collapse the config panel
   */
  const handleExpandPanel = (event) => {
		setPanelToggle(event);
	}

  /**
   * Click event to handle to start the calculating
   */
  const handleCalculate = () => {
    setCalutating(true);
    setTimeout(() => {
      setCalutating(false);
    }, 10000)
  }

  /**
   * Click event to handle cancel the calculate function
   */
  const handleCancelCalculate = () => {
    setCalutating(false);
  }

  /**
   * 
   * @param {*} event 
   * Event to display the node information on mouse over
   */
  const handleClickInfoEnter = (event) => {
    setAnchorEl(event.currentTarget);
    setOpen(true);
  };

  /**
   * 
   * @param {*} event 
   * Event to hide the node information on mouse exit
   */
  const handleClickInfoLeave = (event) => {
    setAnchorEl(event.currentTarget);
    setOpen(false);
  };

  return {
    anchorEl, open, panelToggle, calutating, displayPanel, setDisplayPanel, handleExpandPanel, handleClickInfoEnter, handleClickInfoLeave, handleCalculate, handleCancelCalculate
  };
};

export default useComputingTaskControlPanel;

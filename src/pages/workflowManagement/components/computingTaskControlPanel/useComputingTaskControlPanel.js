import { useEffect, useState } from "react";
import { GET_TASK_DETAILS } from "../../../../core/services/dataService/workSpace/queries";
import { useLazyQuery } from "@apollo/client";
import { taskExecutionStatus } from "../../../../core/enums";


const useComputingTaskControlPanel = (props) => {

  const [displayPanel, setDisplayPanel] = useState(false);
  const [panelToggle, setPanelToggle] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [open, setOpen] = useState(false);
  const [calutating, setCalutating] = useState(false);
  const [inputData, setInputData] = useState({});
  const [outputData, setOutputData] = useState({});
  const [getTaskDetails, { loading }] = useLazyQuery(GET_TASK_DETAILS, { fetchPolicy: 'no-cache' });
  const initialData = { "input": {}, "output": {} };
  const [modelData, setModelData] = useState(initialData);
  const [executionStatus, setExecutionStatus] = useState(taskExecutionStatus.NotStarted);

  useEffect(() => {
    if (!props.workspaceId) {
      setModelData(initialData);
    }
    getTaskDetails({
      variables: {
        "objects": {
          "workspace_id": props.workspaceId,
          "task_instance_id": props.taskInstanceId,
          "task_id": props.taskId,
        }
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      if (res?.data?.get_task_instance_data?.length !== 0) {
        setModelData({ "input": res.data.get_task_instance_data[0].in_jsonb, "output": res.data.get_task_instance_data[0].out_jsonb });
        setExecutionStatus(res.data.get_task_instance_data[0].last_execution_status);
      } else {
        setModelData(initialData);
      }
    }).catch((err) => {
      setModelData(initialData);
    })
  }, [props.workspaceId, props.taskInstanceId, props.taskId]);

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
    //console.log(inputData);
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

  const handlePanelClose = () => {
    setDisplayPanel(false);
    setPanelToggle(false);
    props.setPanel(false);
    props.unSelectNode();
  }

  return {
    modelData, anchorEl, open, panelToggle, calutating, displayPanel, handlePanelClose, handleExpandPanel, handleClickInfoEnter, handleClickInfoLeave, handleCalculate, handleCancelCalculate, setInputData, setOutputData, loading, executionStatus
  };
};

export default useComputingTaskControlPanel;

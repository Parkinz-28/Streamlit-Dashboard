import { useState } from "react";
import { useSelector } from "react-redux";
import { useSubscription } from "@apollo/client";
import { NODE_UPGRADE_DATA } from "@core/services/dataService/workSpace/subscription";

const useTaskUpgrade = (props) => {
  const workspaceId = useSelector((store) => store.workSpaceSaveInfo?.workSpaceId);

  const [tasks, setTasks] = useState({});
  const totalTaskLength = Object.values(tasks).reduce((acc,val) => {
    return acc + val?.length;
  },0);

  const count =  Object.values(tasks).reduce((acc,val) => {
    return acc + val?.filter(item => item.checked).length;
  },0);

  useSubscription(NODE_UPGRADE_DATA,{
    variables:{
      workspaceId : workspaceId
    },
    onData:(result) => {
      let data = result?.data?.data?.fn_get_node_upgrades[0];
      let newData = {};
      for (let key in data) {
        if (data[key] !== null && typeof data[key] !== 'string') {
          newData[key] = data[key]?.map((item) => {
            let updatedItem = { ...item };
            updatedItem.checked = false;
            return updatedItem;
          });
        }
      }
      setTasks(newData);
    }
  });

  const handleCloseTaskUpgrade = () => {
    props.setOpenTaskUpgradeDialog(false);
  };

  const handleUpgradeBtnClick = () => {};

  const handleSelectAllCheckBoxs = (value) => {
    let updatedObj = {...tasks};
    Object.keys(tasks).forEach((key) => {
      let updatedValue = updatedObj[key]?.map((item) => ({...item,checked:value}));
      updatedObj[key] = [...updatedValue];
    });
    setTasks(updatedObj);
  };
  const handleAllCheck = (event) => {
    handleSelectAllCheckBoxs(event.target.checked);
  };
  const handleCheckBoxClick = (event, task) => {
    task.checked = event?.target.checked;
    setTasks(prevState => ({...prevState}));
  }

  return {
    count,
    tasks,
    handleCloseTaskUpgrade,
    handleUpgradeBtnClick,
    handleAllCheck,
    handleCheckBoxClick,
    totalTaskLength
  };
};

export default useTaskUpgrade;

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useMutation, useQuery } from "@apollo/client";
import { NODE_UPGRADE_DATA } from "@core/services/dataService/workSpace/queries";
import { NODE_UPGRADE } from "@core/services/dataService/workSpace/mutations";
import { AGGREGATOR, TASK, TASK_UPGRADE_TYPE } from "@core/constants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { useTranslation } from "react-i18next";
import { setIsTaskUpgradeInProgress, setBatchUpgradeProgress } from "../../store/workspaceSlice";

const useTaskUpgrade = (props) => {
  const dispatch = useDispatch();
  const workspaceId = useSelector((store) => store.workSpaceSaveInfo?.workSpaceId);
  const [nodeUpgrade] = useMutation(NODE_UPGRADE,{fetchPolicy:'no-cache'});
  const [tasks, setTasks] = useState({});
  const [errorMessage,setErrorMessage] = useState(false);
  const { displayErrorSnackBar } = useSnackBarService();
  const { t } = useTranslation();

  const totalTaskLength = Object.values(tasks).reduce((acc,val) => {
    return acc + val?.length;
  },0);

  const checkedItemsCount =  Object.values(tasks).reduce((acc,val) => {
    return acc + val?.filter(item => item.checked).length;
  },0);

  useQuery(NODE_UPGRADE_DATA,{
    variables:{
      workspaceId : workspaceId
    },
    fetchPolicy: 'no-cache',
    onCompleted:(result) => {
      let data = result?.fn_get_node_upgrades[0];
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

  const handleUpgradeBtnClick = () => {
    if (checkedItemsCount === 0) {
      setErrorMessage(true);
      return;
    }
    const payload = [];
    Object.entries(tasks).forEach(([key,value]) => {
      if(key === TASK_UPGRADE_TYPE[0] || key === TASK_UPGRADE_TYPE[1]){
        let checkedValue = value?.filter((item) => item?.checked).map((data) => data.id);
        checkedValue?.length !== 0 && payload.push({
          changeType: key === TASK_UPGRADE_TYPE[1] ? TASK_UPGRADE_TYPE[2] : key,
          nodeType: AGGREGATOR[0],
          latestIds:checkedValue
        });
      }else{
        let taskCheckedValue = value
          ?.filter((item) => item?.checked && item.id && item.type === TASK)
          .map((data) => data.id);
        let aggCheckedValue = value
          ?.filter(
            (item) => item?.checked && item.id && item.type === AGGREGATOR[1]
          )
          .map((data) => data.id);
        if (taskCheckedValue?.length !== 0) {
          payload.push({
            changeType: TASK_UPGRADE_TYPE[3],
            nodeType: TASK,
            latestIds: taskCheckedValue,
          });
        }
        if (aggCheckedValue?.length !== 0) {
          payload.push({
            changeType: TASK_UPGRADE_TYPE[3],
            nodeType: AGGREGATOR[0],
            latestIds: aggCheckedValue,
          });
        }
    }
    });
    nodeUpgrade({
      variables:{
        payload_json: payload,
        workspaceid: workspaceId
      }
    }).then( res => {
      dispatch(setIsTaskUpgradeInProgress(true));
      dispatch(setBatchUpgradeProgress(`...`));
    }).catch((err)=> {
      if(err){
        displayErrorSnackBar(t("SnackBar.NodeUpgradesFailed"));
      }
    })
    handleCloseTaskUpgrade();
  };

  const handleSelectAllCheckBoxs = (value) => {
    let updatedObj = {...tasks};
    Object.keys(tasks).forEach((key) => {
      let updatedValue = updatedObj[key]?.map((item) => ({...item,checked:value}));
      updatedObj[key] = [...updatedValue];
    });
    setTasks(updatedObj);
  };
  const handleAllCheck = (event) => {
    if (event.target.checked && errorMessage) {
      setErrorMessage(false);
    }
    handleSelectAllCheckBoxs(event.target.checked);
  };
  const handleCheckBoxClick = (event, task) => {
    if (event?.target.checked && errorMessage) {
      setErrorMessage(false);
    }
    task.checked = event?.target.checked;
    setTasks(prevState => ({...prevState}));
  }

  return {
    checkedItemsCount,
    tasks,
    handleCloseTaskUpgrade,
    handleUpgradeBtnClick,
    handleAllCheck,
    handleCheckBoxClick,
    totalTaskLength,
    errorMessage
  };
};

export default useTaskUpgrade;

import { useState } from "react";
import { setOpenTaskUpgradeDialog } from "../store/taskUpgradeSlice";
import { useDispatch, useSelector } from "react-redux";
const useTaskUpgrade = ()=>{
    const dispatch = useDispatch();
    
  const openTaskUpgradeDialog = useSelector((appStore) => appStore.taskUpgradeStore.openTaskUpgradeDialog);
    const [selectAllTaskChkBox, setSelectAllTaskChkBox] = useState(false)
    const [tasks, setTasks] = useState([{id: 1, name: "MCT v2.1", time: "52 minutes ago", instances: 23, checked: false},
        {id: 2, name: "MCT v3.0", time: "Yesterday at 8:33 PM", instances: 23, checked: false},
        {id: 3, name: "Precalculation v2.1", time: "05/07/2024 3:24 PM", instances: 23, checked: false},
        {id: 4, name: "AC Cable Data v1.3", time: "16/07/2024 1:24 AM", instances: 23, checked: false},
        {id: 5, name: "Other Cool Task v2.1", time: "10/01/2022 minutes ago", instances: 23, checked: false},
    ]);

    const count = tasks.filter((task)=> task.checked === true)?.length || 0;

    const handleCloseTaskUpgrade = ()=>{
        dispatch(setOpenTaskUpgradeDialog(false));
    };

    const handleUpgradeBtnClick = ()=>{
    };

    const handleSelectAllCheckBoxs = (value)=>{
        const selectAllCheckBoxs = tasks.map((item)=>{ 
            return({...item , checked : value})
         });
         setTasks(selectAllCheckBoxs); 
    }
    const handleAllCheck = (event)=>{
        handleSelectAllCheckBoxs(event.target.checked);
        setSelectAllTaskChkBox(event.target.checked);
    };

    return {
        count, tasks, handleCloseTaskUpgrade, handleUpgradeBtnClick, handleAllCheck, 
        selectAllTaskChkBox, setSelectAllTaskChkBox, setTasks, openTaskUpgradeDialog
    }
};

export default useTaskUpgrade;
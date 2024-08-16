const useTaskUpgradeNodeList = (props)=>{
    const handleCheckBoxClick = (event, taskDetails)=>{
        const updatedTask = props.tasks.map(task=>
            task?.id === taskDetails?.id ? {...task, checked: !task.checked} : task
        )
        props.setTasks(updatedTask);
        if(event.target.checked){
            if(props.tasks?.length === props.count + 1){
                props.setSelectAllTaskChkBox(true);
            }
        }else{
            props.setSelectAllTaskChkBox(false);
        }
    }

    return {
        handleCheckBoxClick
    }
};

export default useTaskUpgradeNodeList;
import { useEffect, useState } from "react";
import { createParameters } from "../../../../../../core/utilities/dataModelUtilities";

const useExportToCSV = (props) => {
    const [openDownloadDialog, setOpenDownloadDialog] = useState(false);
    const [data, setData] = useState({});
    const [listData, changelistData] = useState([]);
    const [updatedList, changeUpdatedList] = useState([]);
    const dataExport = (e) => {
        if (e.target.checked) {
            changeUpdatedList([...updatedList, e.target.value]);
        } else {
            const newUpdatedList = [...updatedList];
            newUpdatedList.splice(updatedList.indexOf(e.target.value), 1);
            changeUpdatedList(newUpdatedList);
        }
        changelistData(updatedList);
    }
    
    let output = {};

    useEffect(() => {
        createParameters(props.modelData.input, output, props.taskName, props.closeDialog);
        setData(output);
    },[props.modelData.input]);
    

    const handleCancelDialog = () => {
        props.closeDialog();
    }
   
    return {
        data, openDownloadDialog, setOpenDownloadDialog, handleCancelDialog, updatedList, dataExport, listData
    };
}

export default useExportToCSV;
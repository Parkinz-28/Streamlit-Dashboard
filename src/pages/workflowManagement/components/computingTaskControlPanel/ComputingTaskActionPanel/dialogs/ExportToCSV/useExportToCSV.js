import { useEffect, useState } from "react";
import { createParameters } from "../../../../../../../core/utilities/dataModelUtilities";

const useExportToCSV = (props) => {
    const [isDownloadDialogOpened, setIsDownloadDialogOpened] = useState(false);
    const [data, setData] = useState({});
    const [downloadTime, setDownloadTime] = useState();
   
    const dataExport = (e, item) => {
        if (e.target.checked) {
            const newUpdatedList = {...data};
            const filteredData = Object.values(newUpdatedList).map((v) => v[0] === item[0] ? ({...v, checked : true}) : v);
            setData(filteredData);
       }
       else {
        const newUpdatedList = {...data};
        const filteredData = Object.values(newUpdatedList).map((v) => v[0] === item[0] ? ({...v, checked : false}) : v);
        setData(filteredData);
       }
    }
    
    let output = {};

    useEffect(() => {
        createParameters(props.modelData.output, output, props.taskName);
        const data = Object.entries(output).map((item) => ({...item, checked: true}));
        setData(data);
    }, [props.modelData.output]);
    
    const getTimeandDate = () => {
        setDownloadTime(new Date().getFullYear() + "-" + ('0'+(new Date().getMonth()+1)).slice(-2) + "-" + ('0'+(new Date().getDate()+1)).slice(-2) + "T" + ('0'+(new Date().getHours()+1)).slice(-2) + ('0'+(new Date().getMinutes()+1)).slice(-2) + ('0'+(new Date().getSeconds()+1)).slice(-2));
    }
    

    const onDownloadCloseClick = () => {
        props.closeDialog();
    }
   
    return {
        data, isDownloadDialogOpened, downloadTime, setIsDownloadDialogOpened, onDownloadCloseClick, dataExport, getTimeandDate
    };
}

export default useExportToCSV;
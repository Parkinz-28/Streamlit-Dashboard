import { useEffect, useState } from "react";
import { createExportToCSV } from "../../../../../../../core/utilities/dataModelUtilities";
import { getExportToCSV } from "core/services/executionService/exportToCsvRequest";
import { useSelector } from "react-redux";
import { getToken } from "core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { sasApiRequest } from "core/services/authService/authConfig";
import { getTimeandDate } from "core/utilities/dateFormatUtilities";
import { CLICK_AWAY, ERROR } from "core/constants";
import { t } from "i18next";

const useExportToCSV = (props) => {
    const { instance } = useMsal();
    const [isDownloadDialogOpened, setIsDownloadDialogOpened] = useState(false);
    const [data, setData] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [snackMessage, setSnackMessage] = useState("");
    const [variant, setVariant] = useState("default");
    const [openSnack, setOpenSnack] = useState(false);
    const workspaceId = useSelector((store) => store.workSpaceSaveInfo.workSpaceId);
    const dataExport = (e, item) => {
        if (e.target.checked) {
            const newUpdatedList = { ...data };
            const filteredData = Object.values(newUpdatedList).map((v) => v[0] === item[0] ? ({ ...v, checked: true }) : v);
            setData(filteredData);
        }
        else {
            const newUpdatedList = { ...data };
            const filteredData = Object.values(newUpdatedList).map((v) => v[0] === item[0] ? ({ ...v, checked: false }) : v);
            setData(filteredData);
        }
    }

    let output = {};

    useEffect(() => {
        createExportToCSV(props.modelData.output, output);
        const data = Object.entries(output).map((item) => ({ ...item, checked: true }));
        setData(data);
    }, [props.modelData.output]);

    const onDownloadCloseClick = () => {
        props.closeDialog();
    }

    const getAllCheckedParams = (output) => {
        let paramValue = [];
        Object.values(output).map((item) => {
            if(item && item.checked === true){
                let itemObj = {paramName:item[0],path:item[1]?.path}
                paramValue.push(itemObj);
            }
        })
        return paramValue;
    }

    const onExportClick = () => {
        let paramValues = getAllCheckedParams(data);
        if(paramValues.length === 0){
            setVariant(ERROR);
            setSnackMessage(t("SELECTATLEASTONEPARAMETER"));
            setOpenSnack(true);
            setIsLoading(false);
        }else{
            let payload = {
                "workspaceId": workspaceId,
                "taskInstanceId": parseInt(props.taskInstanceId),
                "fileName": props.taskName,
                "paramInfo": paramValues
            }
            setIsLoading(true);
            getToken(instance, sasApiRequest).then((data) => {
                let token = data?.accessToken;
                getExportToCSV(token, payload)
                .then((response) => {
                    if(response?.data){
                        const blob = new Blob([response.data], { type: "text/csv" });
                        const link = document.createElement("a");
                        const url = URL.createObjectURL(blob);
                        link.setAttribute("href", url);
                        link.setAttribute("download", `${props.taskName}_${getTimeandDate()}.csv`);
                        link.style.visibility = "hidden";
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        setIsLoading(false);
                    }
                }).catch((error) => {
                    setVariant(ERROR);
                    setSnackMessage(error?.response?.data?.detail);
                    setOpenSnack(true);
                    setIsLoading(false);
                });
            });
        }
    }

    const handleSnackClose = (event, reason) => {
        if (reason === CLICK_AWAY) return;
        setOpenSnack(false);
    };
    return {
        data, isDownloadDialogOpened, setIsDownloadDialogOpened, onDownloadCloseClick, dataExport, onExportClick, openSnack, handleSnackClose, snackMessage, variant, isLoading
    };
}

export default useExportToCSV;
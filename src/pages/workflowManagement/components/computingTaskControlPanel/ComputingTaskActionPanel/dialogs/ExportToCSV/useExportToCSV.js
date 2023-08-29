import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useMsal } from "@azure/msal-react";
import { t } from "i18next";

import { getExportToCSV } from "core/services/executionService/exportToCsvRequest";
import { getToken } from "core/services/authService/authService";
import { sasApiRequest } from "core/services/authService/authConfig";
import { getTimeandDate } from "core/utilities/dateFormatUtilities";
import useSnackBarService from "core/utilities/useSnackBarService";
import { GROUP, PARAMETER } from "core/constants";

const useExportToCSV = (props) => {
    const { displayErrorSnackBar } = useSnackBarService();
    const { instance } = useMsal();
    const [isDownloadDialogOpened, setIsDownloadDialogOpened] = useState(false);
    const [data, setData] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const workspaceId = useSelector((store) => store.workSpaceSaveInfo.workSpaceId);
    const [inputData, setInputData] = useState([]);
    const [isSwitchClicked, setIsSwitchClicked] = useState(true);
    const [parameter, setParameter] = useState([]);
    const dataExport = (e, val) => {
        const modifiedObject = parameter?.map((group) => {
            const modifiedGroup = { ...group };
            Object.keys(modifiedGroup).forEach((key) => {            
              if (
                modifiedGroup[key].type === PARAMETER &&
                modifiedGroup[key].displayName === e.target.value &&
                modifiedGroup[key].path === val.path
              ) {
                modifiedGroup[key].checked = !modifiedGroup[key].checked;
              }
            });
            return modifiedGroup;
          });
          setParameter(modifiedObject);
          const modifiedInputObject = inputData?.map((group) => {
            const modifiedGroup = { ...group };
            Object.keys(modifiedGroup).forEach((key) => {
              if (
                modifiedGroup[key].type === PARAMETER &&
                modifiedGroup[key].displayName === e.target.value && 
                modifiedGroup[key].path === val.path 
              ) {
                modifiedGroup[key].checked = !modifiedGroup[key].checked;
              }
            });
            return modifiedGroup;
          });
          setInputData(modifiedInputObject);
    }

    const displayInputOutputData = (data) => {
        const getProcessedData = processObjectToArray(data);
        const filteredData = getFilteredData(getProcessedData);
        return filteredData;
    }

    useEffect(() => {
        let inputDataJson = displayInputOutputData(props.modelData.input)
        let outputData = displayInputOutputData(props.modelData.output)
        setParameter(outputData);
        setInputData(inputDataJson);
    }, [props.modelData.input, props.modelData.output]);

    const onDownloadCloseClick = () => {
        props.closeDialog();
    }

    const getAllCheckedParams = (object) => {
        const checkedData = [];
        object.forEach((group) => {
          Object.values(group).sort((a, b) => a.order - b.order).forEach((parameter) => {
            if (parameter && parameter.checked) {
              let itemObj = { paramName: parameter?.displayName, path: parameter?.path }
              checkedData.push(itemObj);
            }
          });
        });
        return checkedData;
    }

    const processObjectToArray = (modelData) => {
        if (modelData !== undefined && modelData !== null) {
          let output = [];
          Object.entries(modelData).forEach((item) => {
            const [key, value] = item;
            if (Object.keys(value).length) {
              value.pathName = key;
              output.push(value);
            }
          });
          return output;
        }
      };

      const getFilteredData = (data) => {
        let output = data.filter((item) => {
          return item.type === GROUP;
        });
        const modifiedObject = output.map((group) => {
          const modifiedGroup = { ...group }; // create a copy of the group object
          Object.keys(modifiedGroup).forEach((key) => {
            if (modifiedGroup[key].type === PARAMETER) {
              modifiedGroup[key].checked = true;
              modifiedGroup[key].finalPath = modifiedGroup.pathName + "." + key;
            }
          });
          return modifiedGroup;
        });
        output = modifiedObject.sort((a, b) => {
          return a["order"] - b["order"];
        });
        return output;
      };

    const onExportClick = () => {
        let paramValues = getAllCheckedParams(parameter);
        let inputParams = getAllCheckedParams(inputData);
        if(paramValues.length === 0){
            displayErrorSnackBar(t("SELECTATLEASTONEPARAMETER"))
            setIsLoading(false);
        }else{
            let payload = {
                "workspaceId": workspaceId,
                "taskInstanceId": parseInt(props.taskInstanceId),
                "fileName": props.taskName,
                "inputParamInfo": isSwitchClicked ? inputParams : [],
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
                    displayErrorSnackBar(error?.response?.data?.detail);
                    setIsLoading(false);
                });
            });
        }
    }

    const handleSwitchClick = () => {
        setIsSwitchClicked(!isSwitchClicked);
    }
    return {
        parameter, isSwitchClicked, handleSwitchClick, inputData, data, isDownloadDialogOpened, setIsDownloadDialogOpened, onDownloadCloseClick, dataExport, onExportClick, isLoading
    };
}

export default useExportToCSV;
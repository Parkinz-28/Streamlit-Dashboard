import { useEffect, useState,useMemo } from "react";
import { useSelector } from "react-redux";
import { useMsal } from "@azure/msal-react";
import { useSearchParams } from 'react-router-dom';
import { EXCLUDE_FROM_EXPORT, PARAMETER, ORIGINS, ID, CONTENT_TYPE, DOWNLOAD_TEXT, HIDDEN_TEXT } from "@core/constants";
import { getExportCanvasToCSV } from "@core/services/executionService/exportToCsvRequest";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { getTimeandDate } from "@core/utilities/dateFormatUtilities";
import metaDataService from "@core/utilities/metaDataService";


const useExportToCSV = (props) => {
    const { instance } = useMsal();
    const [searchParams] = useSearchParams();

    const [isLoading, setIsLoading] = useState(false);
    const [inputData, setInputData] = useState([]);
    const [isSwitchClicked, setIsSwitchClicked] = useState(true);
    const [parameter, setParameter] = useState([]);
    const [isCheckAll, setIsCheckAll] = useState(true);
    const [isError, setIsError] = useState(false);
    const [checkboxChecked, setCheckboxChecked] = useState(true);
    const inputJson = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.Input_jsonb);
    const outputJson = useSelector((state) => state.workspaceStore.canvas.selectedNode.Output);
    const [modelData,] = useState({input: inputJson, output: outputJson});
    const additionalConfigurationDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration);
    const inputMetadata = useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata);
    const projectStage = useSelector((state) => state.workspaceStore?.selectedProject?.projectStage);
    const projectName = useSelector(
      (state) => state.workspaceStore.selectedProject?.projectName
    );
    const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);

    const dataExport = (e, val) => {
        const modifiedObject = parameter?.map((group) => {
            const modifiedGroup = { ...group };
            Object.keys(modifiedGroup).forEach((key) => {            
              if (
                modifiedGroup[key].type === PARAMETER &&
                modifiedGroup[key].displayName === e.target.value &&
                modifiedGroup[key].path === val?.path &&
                modifiedGroup[key].order === val?.order &&
                modifiedGroup[key].source === val?.source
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
                modifiedGroup[key].path === val.path &&
                modifiedGroup[key].order === val?.order &&
                modifiedGroup[key].source === val?.source
              ) {
                modifiedGroup[key].checked = e.target.checked;                
              }             
            });
            return modifiedGroup;
          });
          setInputData(modifiedInputObject);
          checkAllCheckboxChecked(modifiedInputObject, modifiedObject);
          setIsError(false);
    };

    // Resolve node aliases by using the input meta data and output groups
    const resolvedInputData = useMemo(() => {
      const { resolve } = metaDataService(inputMetadata);
      return resolve(inputData);
    }, [inputData, inputMetadata]);

    const resolvedOutputData = useMemo(() => {
      const { resolve } = metaDataService(inputMetadata);
      return resolve(parameter);
    }, [parameter, inputMetadata]);

    const workspaceId = useSelector((store) => store.workSpaceSaveInfo.workSpaceId);
    const {taskId, label} = useSelector((store) => {
      const nodeDetails = store.workspaceStore.canvas.selectedNode.nodeDetails;
      return {
        taskId: nodeDetails?.data?.taskId,
        label: nodeDetails?.data?.label
      };
    });

    const taskInstanceId = searchParams?.get(ID);

    //Below function is to change the checked value of Select All checkbox if any of the child checkbox value is changed
    const checkAllCheckboxChecked = (obj, obj2) => {
      let mergedArray = [...obj, ...obj2]
      let checkTrueOrFalse = [];
      mergedArray?.forEach((values) => {
            const updateValues = {...values};
            checkTrueOrFalse?.push(Object.values(updateValues)
              .filter(
                (item) =>
                  item?.type === PARAMETER
              )
              .every((item) => item?.checked === true));
            })
          setIsCheckAll(checkTrueOrFalse.every(item => item === true));
    }

    const InputOutputData = (e,obj) => {
      const modifiedObject = obj?.map((group) => {
        const modifiedGroup = { ...group };
        Object.keys(modifiedGroup).forEach((key) => {
          if (modifiedGroup[key].type === PARAMETER) {
            modifiedGroup[key].checked = e?.target?.checked;
          }
        });
        return modifiedGroup;
      });
      return modifiedObject;
    }

    const handleSelectAll = (e) => {
      setIsCheckAll(!isCheckAll);
      let inputDataObject = InputOutputData(e,inputData);
      let outputDataObject = InputOutputData(e, parameter);
      setInputData(inputDataObject);
      setParameter(outputDataObject);
      setIsError(false);
    }

    const getGroupLevelCheckboxData = (e, obj, value) => {
      const modifiedInputObject = obj?.map((group) => {
        const modifiedGroup = { ...group };
        if (modifiedGroup?.order === value?.order) {
          modifiedGroup.checked = e?.target?.checked;
          Object.keys(modifiedGroup).forEach((key) => {
            if (
              modifiedGroup[key].type === PARAMETER &&
              modifiedGroup.order === value?.order
            ) {
              modifiedGroup[key].checked = e?.target?.checked;
            }
          });
        }
        return modifiedGroup;
      });
      checkAllCheckboxChecked(inputData, parameter);
      return modifiedInputObject
    }

    const groupLevelInputCheckbox = (e, value) => {
      let inputDataObject = getGroupLevelCheckboxData(e,inputData,value);
      setInputData(inputDataObject);
      setIsError(false);
    };

    const groupLevelOutputCheckbox = (e, value) => {
      let outputDataObject = getGroupLevelCheckboxData(e,parameter,value)
      setParameter(outputDataObject);
      setIsError(false);
    };

    const displayInputOutputData = (data, source) => {
        const getProcessedData = processObjectToArray(data);
        const filteredData = getFilteredData(getProcessedData, source);
        return filteredData;
    }

    useEffect(() => {
        let inputDataJson = displayInputOutputData({...modelData.input}, ORIGINS.input)
        let outputData = displayInputOutputData({...modelData.output}, ORIGINS.output)
        setParameter(outputData);
        setInputData(inputDataJson);
    }, [modelData]);
 
    const onDownloadCloseClick = () => {
        props.closeDialog();
    }

    const getAllCheckedParams = (object) => {
        const checkedData = [];
        object.forEach((group) => {
          if(!group?.hasOwnProperty(EXCLUDE_FROM_EXPORT)) {
          Object.values(group).filter((e) => e.type === PARAMETER).sort((a, b) => a.order - b.order).forEach((parameter) => {
            if (parameter && parameter.checked) {
              let itemObj = { paramName: parameter?.displayName, path: parameter?.path }
              checkedData.push(itemObj);
            }
          });
        }
        });
        return checkedData;
    }
    let outputObjectLength = getAllCheckedParams(parameter);

    const processObjectToArray = (modelData) => {
       let tempModelData = JSON.parse(JSON.stringify(modelData));
        if (tempModelData !== undefined && tempModelData !== null) {
          let output = [];
          Object.entries(tempModelData).forEach((item) => {
            const [key, value] = item;
            if (Object.keys(value).length) {
              value['checked'] = true;
              value.pathName = key;
              output.push(value);
            }
          });
          return output;
        }
      };

      const getFilteredData = (data, source) => {
        const modifiedObject = data.map((group) => {
          const modifiedGroup = { ...group }; // create a copy of the group object
          Object.keys(modifiedGroup).forEach((key) => {
            if (modifiedGroup[key].type === PARAMETER) {
              modifiedGroup[key].checked = true;
              modifiedGroup[key].path = modifiedGroup.pathName + "." + key;
              modifiedGroup[key].source = source;
            }
          });
          return modifiedGroup;
        });
        modifiedObject.sort((a, b) => {
          return a["order"] - b["order"];
        });
        return modifiedObject;
      };

    const onExportClick = () => {
      let paramValues = getAllCheckedParams(parameter);
      let inputParams = getAllCheckedParams(inputData);
      let inputParamFilter = [];
      let outputParamFilter = [];
      if (isSwitchClicked && inputParams.length !== 0) {
        inputParamFilter = inputParams.map((item) => item.path)
      }
      if (paramValues.length !== 0 && !additionalConfigurationDetails?.ExcludeOutputParamsForExport) {
        outputParamFilter = Object.values(paramValues).map((item) => item.path)
      }
      const updatedStageName = projectStage?.name;
      if (outputParamFilter.length === 0 && inputParamFilter.length === 0) {
        setIsError(true);
        setIsLoading(false);
      } else {
        let payload = {
          workspaceId: workspaceId,
          projectName: projectName,
          projectPhase: updatedStageName,
          studyId: props.studyId,
          version: workSpaceSliceInfo?.majorVersion?.toString(),
          "taskInstanceInfo": [
            {
              "taskInstanceId": parseInt(taskInstanceId),
              "taskInstanceName": label,
              "taskId": taskId,
              "inputParamFilter": inputParamFilter,
              "outputParamFilter": outputParamFilter
            }
          ],
          "gatorTaskInstanceInfo": []
        }
        setIsLoading(true);
        getToken(instance, utilityServiceApiRequest).then((data) => {
          let token = data?.accessToken;
          getExportCanvasToCSV(token, payload)
            .then((response) => {
              if (response?.data) {
                const blob = new Blob([response.data], { type: CONTENT_TYPE });
                const link = document.createElement("a");
                const url = URL.createObjectURL(blob);
                link.setAttribute("href", url);
                link.setAttribute(DOWNLOAD_TEXT, `${label}_${getTimeandDate()}.xlsx`);
                link.style.visibility = HIDDEN_TEXT;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                setIsLoading(false);
              }
            }).catch((error) => {
              setIsError(true);
              setIsLoading(false);
            });
        });
      }
    }

    const handleSwitchClick = () => {  
        let paramValues = getAllCheckedParams(parameter);   
        let inputParams = getAllCheckedParams(inputData);
        if(paramValues.length !== 0 || inputParams.length !== 0){
          setIsError(false);
        }
        setIsSwitchClicked(!isSwitchClicked);
        setCheckboxChecked(!checkboxChecked);
    }
    return {
      isCheckAll,
      groupLevelOutputCheckbox,
      groupLevelInputCheckbox,
      handleSelectAll,
      isSwitchClicked,
      handleSwitchClick,
      onDownloadCloseClick,
      dataExport,
      onExportClick,
      isLoading,
      isError,
      checkboxChecked,
      outputObjectLength,
      taskId,
      additionalConfigurationDetails,
      resolvedInputData,
      resolvedOutputData
    };
}

export default useExportToCSV;
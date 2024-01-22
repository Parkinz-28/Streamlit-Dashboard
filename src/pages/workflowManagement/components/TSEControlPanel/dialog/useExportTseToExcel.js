import { MODEL_KEYS, CONTENT_TYPE, DOWNLOAD_TEXT, HIDDEN_TEXT, PARAMETER } from "@core/constants";
import { getExportTseTableToExcel } from "@core/services/executionService/exportToCsvRequest";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getToken } from "@core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { sasApiRequest } from "@core/services/authService/authConfig";
import { useParams } from "react-router-dom";
import { getTimeandDate } from "@core/utilities/dateFormatUtilities";

const useExportTseToExcel = (props) => {
  const { instance } = useMsal();
  const { projectStage } = useParams();
  const InputGroups = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb
  );
  const [modelData, setModelData] = useState(InputGroups);
  const [isCheckAll, setIsCheckAll] = useState(true);
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const initInputValues = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.Input.initInputValues
  );
  const workspaceId = useSelector(
    (store) => store.workSpaceSaveInfo.workSpaceId
  );
  const projectName = useSelector(
    (state) => state.workspaceStore.selectedProject?.projectName
  );
  const studyID = useSelector(
    (store) => store.workspaceStore.canvas.workSpace.study_id
  );

  const displayInputOutputData = (data) => {
    const getProcessedData = processObjectToArray(data);
    const filteredData = getFilteredData(getProcessedData);
    return filteredData;
  };

  useEffect(() => {
    let inputDataJson = displayInputOutputData(
      JSON.parse(JSON.stringify(InputGroups))
    );
    setModelData(inputDataJson);
  }, [InputGroups]);

  const processObjectToArray = (modelData) => {
    let emptyArr = [];
    Object.entries(modelData).forEach(([groupKey, groupValue], groupIndex) => {
      if (groupValue.type === MODEL_KEYS.Group) {
        groupValue.checked = true;

        emptyArr.push(groupValue);
        return processObjectToArray(groupValue);
      }
    });
    return emptyArr;
  };

  const recursivelyCheckType = (obj) => {
    if (typeof obj === "object" && obj !== null) {
      Object.keys(obj).forEach((key) => {
        const path = initInputValues[key]?.path;
        if (obj[key]?.type === PARAMETER) {
          obj[key].checked = true;
          obj[key].path = path;
        }
        recursivelyCheckType(obj[key]);
      });
    }
  };

  const getFilteredData = (data) => {
    const modifiedObject = data.map((group) => {
      const modifiedGroup = { ...group };
      recursivelyCheckType(modifiedGroup);
      return modifiedGroup;
    });
    modifiedObject.sort((a, b) => a["order"] - b["order"]);
    return modifiedObject;
  };

  const onDownloadCloseClick = () => {
    props.closeTseExportDialog();
  };

  const dataExport = (e, val) => {
    const modifiedInputObject = modelData?.map((group) => {
      const modifiedGroup = { ...group };
      Object.keys(modifiedGroup).map((key) => {
        if (
          modifiedGroup[key].type === PARAMETER &&
          modifiedGroup[key].displayName === e.target.value &&
          modifiedGroup[key].path === val.path &&
          modifiedGroup[key].order === val?.order
        ) {
          modifiedGroup[key].checked = e.target.checked;
        }
      });
      return modifiedGroup;
    });
    setModelData(modifiedInputObject);
    checkAllCheckboxChecked(modifiedInputObject);
    setIsError(false);
  };

  const toggleChildCheckbox = (e, obj) => {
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
  };

  const handleSelectAll = (e) => {
    setIsCheckAll(!isCheckAll);
    let inputData = toggleChildCheckbox(e, modelData);
    setModelData(inputData);
  };

  const getAllCheckboxValues = (group) => {
    let checkTrueOrFalse = [];
    checkTrueOrFalse?.push(
      Object.values(group)
        .filter((item) => item?.type === MODEL_KEYS.Group)
        .every((item) => item?.checked === true)
    );
    return checkTrueOrFalse;
  };

  const getAllCheckedParams = (object) => {
    const checkedData = [];

    const processGroup = (group) => {
      Object.values(group)
        .filter((e) => e?.type === PARAMETER)
        .sort((a, b) => a.order - b.order)
        .forEach((parameter) => {
          if (parameter && parameter.checked) {
            let itemObj = {
              paramName: parameter?.displayName,
              path: parameter?.path,
            };
            checkedData.push(itemObj);
          }
        }); 

        // Recursively process nested groups
        Object.values(group).forEach((nestedGroup) => {
          if(nestedGroup && typeof nestedGroup === 'object') {
            processGroup(nestedGroup);
          }
        })
    }
    object.forEach(processGroup);
    return checkedData;
  };

  const onExportClick = () => {
    let paramValues = getAllCheckedParams(modelData);
    if (paramValues.length === 0) {
      setIsError(true);
      setIsLoading(false);
    } else {
      let payload = {
        workspaceId: workspaceId,
        projectName: projectName,
        projectPhase: projectStage,
        studyId: studyID,
        taskId: props?.taskId,
        taskInstanceId: props?.taskInstanceId,
        taskInstanceName: props?.nodeName?.data?.label,
        version: props?.nodeName?.data?.version,
        inputParamInfo: paramValues,
      };
      setIsLoading(true);
      getToken(instance, sasApiRequest).then((data) => {
        let token = data?.accessToken;
        getExportTseTableToExcel(token, payload)
          .then((response) => {
            if (response?.data) {
              const blob = new Blob([response.data], { type: CONTENT_TYPE });
              const link = document.createElement("a");
              const url = URL.createObjectURL(blob);
              link.setAttribute("href", url);
              link.setAttribute(
                DOWNLOAD_TEXT,
                `${props?.nodeName?.data?.label}_${props?.nodeName?.data?.version}_${getTimeandDate()}.xlsx`
              );
              link.style.visibility = HIDDEN_TEXT;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              setIsLoading(false);
            }
          })
          .catch((error) => {
            setIsLoading(false);
          });
      });
    }
  };

  const checkAllCheckboxChecked = (obj) => {
    let checkTrueOrFalse = [];
    obj?.forEach((values) => {
      const updateValues = { ...values };
      checkTrueOrFalse?.push(
        Object.values(updateValues)
          .filter((item) => item?.type === PARAMETER)
          .every((item) => item?.checked === true)
      );
    });
    setIsCheckAll(checkTrueOrFalse.every((item) => item === true));
  };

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
    checkAllCheckboxChecked(modelData);
    return modifiedInputObject;
  };

  const groupLevelInputCheckbox = (e, value) => {
    let inputDataObject = getGroupLevelCheckboxData(e, modelData, value);
    setModelData(inputDataObject);
    setIsError(false);
  };

  return {
    onDownloadCloseClick,
    modelData,
    dataExport,
    isCheckAll,
    handleSelectAll,
    getAllCheckboxValues,
    onExportClick,
    groupLevelInputCheckbox,
    isError,
    isLoading,
  };
}

export default useExportTseToExcel;
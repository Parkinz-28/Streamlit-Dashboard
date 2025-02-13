import { MODEL_KEYS, CONTENT_TYPE, DOWNLOAD_TEXT, HIDDEN_TEXT, PARAMETER, OBJECT, GROUP } from "@core/constants";
import { getExportTseTableToExcel } from "@core/services/executionService/exportToCsvRequest";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getToken } from "@core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { getTimeandDate } from "@core/utilities/dateFormatUtilities";

const useExportTseToExcel = (props) => {
  const { instance } = useMsal();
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

  //Displaying the data on popup window
  const displayInputOutputData = (data) => {
    const getProcessedData = processObjectToArray(data);
    const filteredData = getFilteredData(getProcessedData);
    return filteredData;
  };
  const projectStage = useSelector((state) => state.workspaceStore?.selectedProject?.projectStage);


  useEffect(() => {
    let inputDataJson = displayInputOutputData(
      JSON.parse(JSON.stringify(InputGroups))
    );
    setModelData(inputDataJson);
  }, [InputGroups]);

  //Passing the checked property into the data model 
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
    if (typeof obj === OBJECT && obj !== null) {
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

  //From the input checking all the type belongs to type Group recursively
  const getFilteredData = (data) => {
    const modifiedObject = data.map((group) => {
      const modifiedGroup = { ...group };
      recursivelyCheckType(modifiedGroup);
      return modifiedGroup;
    });
    modifiedObject.sort((a, b) => a["order"] - b["order"]);
    return modifiedObject;
  };

  //Close the popup window
  const onDownloadCloseClick = () => {
    props.closeTseExportDialog();
  };

  //Checking checked/unchecked values of particular group
  const isGroupChecked = (group) => {
    return Object.keys(group).reduce((isChecked, key) => {
      if (group[key].type === PARAMETER) {
        return isChecked && group[key].checked;
      }
      if (group[key].type === GROUP) {
        return isChecked && isGroupChecked(group[key]);
      }
      return isChecked; 
    }, true);
  };

  //Function to send payload in expected output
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
          if(nestedGroup && typeof nestedGroup === OBJECT) {
            processGroup(nestedGroup);
          }
        })
    }
    object.forEach(processGroup);
    return checkedData;
  };

  //Export button click handler
  const onExportClick = () => {
    let paramValues = getAllCheckedParams(modelData);
    const updatedStageName = projectStage?.name;
    if (paramValues.length === 0) {
      setIsError(true);
      setIsLoading(false);
    } else {
      let payload = {
        workspaceId: workspaceId,
        projectName: projectName,
        projectPhase: updatedStageName,
        studyId: studyID,
        taskId: props?.taskId,
        taskInstanceId: props?.taskInstanceId,
        taskInstanceName: props?.nodeName?.data?.label,
        version: props?.nodeName?.data?.version,
        inputParamInfo: paramValues,
      };
      setIsLoading(true);
      getToken(instance, utilityServiceApiRequest).then((data) => {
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
                `${props?.nodeName?.data?.label}_V${props?.nodeName?.data?.version}_${getTimeandDate()}.xlsx`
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

  //Function to check all checkbox are checked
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
    setIsCheckAll(checkTrueOrFalse.every((item) => item === true))
  };

  const onCheckBoxClick = (groupOrParameter, newValue) => {
    changeCheckboxValueRecursively(groupOrParameter, newValue);
    checkAllCheckboxChecked([...modelData])
    setModelData([...modelData]);
  };

  const changeCheckboxValueRecursively = (groupOrParameter, newValue) => {
    if (groupOrParameter.type === PARAMETER) {
      groupOrParameter.checked = newValue;
      return groupOrParameter.checked;
    }
    Object.values(groupOrParameter)
      .filter((obj) => obj.type === PARAMETER || obj.type === GROUP)
      .forEach((child) => changeCheckboxValueRecursively(child, newValue));
  };

  const onSelectAllClicked = (newValue) => {
    setIsCheckAll(newValue)
    modelData.forEach((group) => changeCheckboxValueRecursively(group, newValue));
    setModelData([...modelData]);
    setIsError(false);
  };

  return {
    onDownloadCloseClick,
    modelData,
    isCheckAll,
    isGroupChecked,
    onExportClick,
    onCheckBoxClick,
    isError,
    isLoading,
    onSelectAllClicked
  };
}

export default useExportTseToExcel;
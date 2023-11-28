import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useMsal } from "@azure/msal-react";
import { getToken } from "@core/services/authService/authService";
import { sasApiRequest } from "@core/services/authService/authConfig";
import { getExportCanvasToCSV } from "@core/services/executionService/exportToCsvRequest";
import { getTimeandDate } from "@core/utilities/dateFormatUtilities";
import { useLazyQuery } from "@apollo/client";
import { GETNODENAME } from "@core/services/dataService/workSpace/queries";
import { useParams } from "react-router-dom";
import { CONTENT_TYPE, DOWNLOAD_TEXT, HIDDEN_TEXT, UNINITIALISED } from "@core/constants";
import { REPLACEBACKSLASH } from "@core/utilities/regex";

const useExportCanvas = (props) => {
    const [isLoading, setIsLoading] = useState(false);
    const [isCheckAll, setIsCheckAll] = useState(false);
    const [selectedItems, setSelectedItems] = useState([])
    const workspaceId = useSelector((store) => store.workSpaceSaveInfo.workSpaceId);
    const { instance } = useMsal();
    const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
    const { urlProjectId, studyShortName } = useParams();
    const [showAlertMsg, setShowAlertMsg] = useState(false);

    const [getNodeDetails , { data: nodeName, loading: nodesLoading }] = useLazyQuery(GETNODENAME, { fetchPolicy: 'network-only' })
    const closeExportCanvas = () => {
        props.closeDialog();
    }
    let nodeDetails = nodeName;

    useEffect(() => {
        getNodeDetails({
            variables: { "workspaceId": workspaceId, "projectId": urlProjectId }
        })
    }, [workspaceId, urlProjectId, props.stage, props.studyID])

    const handleCheckboxClick = (e, val) => {
        const initialisedNodeCB = nodeDetails?.fn_get_saved_nodes_details?.map(item => item?.execution_status !== UNINITIALISED).filter(val => val === true);
        const updatedSelectedItems = [...selectedItems];
        const index = updatedSelectedItems.map(item => item.taskInstanceId).indexOf(val.task_instance_id);
        if(index === -1) {
            updatedSelectedItems.push({taskInstanceId: val.task_instance_id, taskInstanceName: val.node_name.replace(REPLACEBACKSLASH, '\\'), taskId: val.task_id}) //if not selected
        }
        else {
            updatedSelectedItems.splice(index, 1) //if already selected
        }
        const sortedList = [...updatedSelectedItems].sort((a,b) => a.taskInstanceName.localeCompare(b.taskInstanceName));
        setSelectedItems(sortedList);
        setIsCheckAll(updatedSelectedItems.length === initialisedNodeCB.length);
        setShowAlertMsg(false);
    }

    const onExportClick = () => {
        const projectName = nodeDetails?.project?.map(projName => projName?.project_name).join('')
        if(selectedItems.length === 0) {
            setIsLoading(false);
            setShowAlertMsg(true);
        } 
        else {
        let payload = {
          workspaceId: workspaceId,
          projectName: projectName,
          studyId: props.studyID,
          version: workSpaceSliceInfo?.majorVersion?.toString(),
          taskInstanceInfo: selectedItems
        }
        setIsLoading(true);
        getToken(instance, sasApiRequest).then((data) => {
            let token = data?.accessToken;
            getExportCanvasToCSV(token, payload)
            .then((response) => {
                if(response?.data){
                    const blob = new Blob([response.data], { type: CONTENT_TYPE });
                    const link = document.createElement("a");
                    const url = URL.createObjectURL(blob);
                    link.setAttribute("href", url);
                    link.setAttribute(DOWNLOAD_TEXT, `${projectName}_${studyShortName}_V${`${workSpaceSliceInfo?.majorVersion}`}_${getTimeandDate()}.xlsx`);
                    link.style.visibility = HIDDEN_TEXT;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    setIsLoading(false);
                }
            }).catch((error) => {
                setIsLoading(false);
            });
        });
    }
    }

    const handleSelectAll = () => {
        setIsCheckAll(!isCheckAll);
        if(!isCheckAll) {
            //select all items
            const updateSelectedItems =  nodeDetails?.fn_get_saved_nodes_details?.filter(item => item.execution_status !== UNINITIALISED).map((item) => {
                return {
                  taskInstanceId: item.task_instance_id,
                  taskInstanceName: item.node_name.replace(REPLACEBACKSLASH, '\\'),
                  taskId: item.task_id
                };
              })
            const sortedItems = [...updateSelectedItems].sort((a,b) => a.taskInstanceName.localeCompare(b.taskInstanceName));
            setSelectedItems(sortedItems);
        }
        else {
            setSelectedItems([]); //deselect
        }
        setShowAlertMsg(false);
    }

    return {
        closeExportCanvas,
        handleCheckboxClick,
        isLoading,
        onExportClick,
        isCheckAll,
        handleSelectAll,
        selectedItems,
        nodeDetails,
        nodesLoading,
        showAlertMsg
    }
}

export default useExportCanvas;
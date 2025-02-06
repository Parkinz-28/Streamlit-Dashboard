import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useMsal } from "@azure/msal-react";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { getExportCanvasToCSV } from "@core/services/executionService/exportToCsvRequest";
import { getTimeandDate } from "@core/utilities/dateFormatUtilities";
import { useLazyQuery } from "@apollo/client";
import { GETNODENAME, GET_AGGREGATOR_NODE } from "@core/services/dataService/workSpace/queries";
import { useParams } from "react-router-dom";
import { CONTENT_TYPE, DOWNLOAD_TEXT, HIDDEN_TEXT, UNINITIALISED } from "@core/constants";
import { REPLACEBACKSLASH } from "@core/utilities/regex";


const useExportCanvas = (props) => {
    const [isLoading, setIsLoading] = useState(false);
    const [selectedNodeItems, setSelectedNodeItems] = useState([])
    const workspaceId = useSelector((store) => store.workSpaceSaveInfo.workSpaceId);
    const { instance } = useMsal();
    const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
    const { urlProjectId, studyShortName } = useParams();
    const [showAlertMsg, setShowAlertMsg] = useState(false);
    const [aggregatorItems, setAggregatorItems] = useState();
    const projectStage = useSelector((state) => state.workspaceStore?.selectedProject?.projectStage);

    const projectName = useSelector(
        (state) => state.workspaceStore.selectedProject?.projectName
      );
    const getCanvasDetails = useSelector(
        (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
    );  
    const [getNodeDetails , { data: nodeName }] = useLazyQuery(GETNODENAME, { fetchPolicy: 'network-only' })
    const [getAggregatorNode , { data: aggregatorNodeName }] = useLazyQuery(GET_AGGREGATOR_NODE, { fetchPolicy: 'network-only' })

    const closeExportCanvas = () => {
        props.closeDialog();
    }
    let nodeDetails = nodeName;
    useEffect(() => {
        getNodeDetails({
            variables: { "workspaceId": workspaceId, "projectId": urlProjectId }
        });
        getAggregatorNode({
            variables: { "workspaceid": workspaceId}
        });
    }, [workspaceId, urlProjectId, props.studyID])

    useEffect(()=>{
        if (aggregatorNodeName !== undefined) {
            setAggregatorItems(aggregatorNodeName?.fn_get_aggregator_node_details)
        }
    },[aggregatorNodeName])
    const workSpaceNodes = getCanvasDetails?.reactFlowInstance?.getNodes?.() ?? [];
    const handleCheckboxClick = (e, val) => {
        const updatedSelectedItems = [...selectedNodeItems];
        const index = updatedSelectedItems.map(item => item.taskInstanceId).indexOf(val.task_instance_id);
        if (index === -1) {
            updatedSelectedItems.push({taskInstanceId: val.task_instance_id, taskInstanceName: val.node_name.replace(REPLACEBACKSLASH, '\\'), taskId: val.task_id}) //if not selected
        } else {
            updatedSelectedItems.splice(index, 1) //if already selected
        }
        const sortedList = [...updatedSelectedItems].sort((a,b) => a.taskInstanceName.localeCompare(b.taskInstanceName));
        setSelectedNodeItems(sortedList);
        setShowAlertMsg(false);
    }
    const onExportClick = () => {
        const updatedStageName = projectStage?.name;
         const aggregatorName = aggregatorItems?.filter((item) =>  item.selectedItem).map((item) => ({
            "aggregatorTaskInstanceId": item.aggregator_instance_id,
            "aggregatorTableId": item.aggregator_table_id,
            "aggregatorTaskInstanceName": item.aggregator_node_name,
            "isTransposeChecked": item?.selected === undefined ? false : item?.selected
         }))
        if(selectedNodeItems?.length === 0 && aggregatorName?.length === 0) {
            setIsLoading(false);
            setShowAlertMsg(true);
        } else {
          let payload = {
            workspaceId: workspaceId,
            projectName: projectName,
            projectPhase: updatedStageName,
            studyId: props.studyID,
            version: workSpaceSliceInfo?.majorVersion?.toString(),
            taskInstanceInfo: selectedNodeItems,
            "gatorTaskInstanceInfo": aggregatorName
         }
        setIsLoading(true);
        getToken(instance, utilityServiceApiRequest).then((data) => {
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

    const handleNodeSelectAll = () => {
        const updateSelectedItems = nodeDetails?.fn_get_saved_nodes_details?.filter((item) => (item.execution_status !== UNINITIALISED && !item?.task?.additional_configuration?.IsFileProcessor)).map((item) => {
            return {
              taskInstanceId: item.task_instance_id,
              taskInstanceName: item.node_name.replace(REPLACEBACKSLASH, "\\"),
              taskId: item.task_id
            };
          })
        const sortedItems = [...updateSelectedItems].sort((a,b) => a.taskInstanceName.localeCompare(b.taskInstanceName));
        setSelectedNodeItems(selectedNodeItems?.length > 0 ? [] : sortedItems);
        setShowAlertMsg(false);
    }
    const aggregatorCheckboxClick = (e,val)=>{
        const aggregatorNode = aggregatorItems?.map((item) => {
            if(item?.aggregator_instance_id === val.aggregator_instance_id) {
                return {...item, selectedItem: !item?.selectedItem, selected: false }
            } else {
                 return item
            }
        })
        setAggregatorItems(aggregatorNode) 
        setShowAlertMsg(false);
    }
    const handleAggrgatorSelectAll = ()=>{
        const selectedAggregatorLength = aggregatorItems?.filter(item => item?.selectedItem).length;
        const checkSelected = selectedAggregatorLength === aggregatorItems?.length
        if(checkSelected || selectedAggregatorLength)
        {
            const unSelectAllAggregator = aggregatorItems?.map(item => {
            return { ...item, selectedItem: false, selected: false }
        })
            setAggregatorItems(unSelectAllAggregator);
        }else{
            const selectAllAggregator = aggregatorItems?.map(item => {
            return { ...item, selectedItem: true }
        })
            setAggregatorItems(selectAllAggregator);
        }
    }
    const handleSingleSelect = (e,val) => {
        const aggregatorNode = aggregatorItems?.map((item) => {
            if (item?.aggregator_instance_id === val.aggregator_instance_id) {
                return { ...item, selected: !item.selected }
            }
            else {
                 return item
            }
        })
        setAggregatorItems(aggregatorNode);
    }
    const handleTransposeClick = () => {
        const selectedCountAggreItems = aggregatorItems?.filter(item => item?.selected).length;
        const checkSelected = selectedCountAggreItems === aggregatorItems?.length;
        if (checkSelected || selectedCountAggreItems > 0) {
            const unSelectAllAggregatorTranspose = aggregatorItems?.map(item => {
                if (item?.aggregator_instance_id !== null) {
                    return { ...item, selected: false };
                }
                return item;
            });
            setAggregatorItems(unSelectAllAggregatorTranspose);
        } else {
            const selectAllAggregatorTranspose = aggregatorItems?.map(item => {
                if (item?.aggregator_instance_id !== null) {
                    return { ...item, selected: item?.selectedItem !== undefined && item?.selectedItem !== false };
                }
                return item;
            });
            setAggregatorItems(selectAllAggregatorTranspose);
        }
    }
    return {
        closeExportCanvas,
        handleCheckboxClick,
        isLoading,
        onExportClick,
        handleNodeSelectAll,
        selectedNodeItems,
        nodeDetails,
        showAlertMsg,
        aggregatorNodeName,
        aggregatorCheckboxClick,
        aggregatorItems,
        handleAggrgatorSelectAll,
        handleSingleSelect,
        handleTransposeClick,
        workSpaceNodes,
    }
}

export default useExportCanvas;
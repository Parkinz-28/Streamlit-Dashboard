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
    const [isCheckAll, setIsCheckAll] = useState(false);
    const [selectedItems, setSelectedItems] = useState([])
    const workspaceId = useSelector((store) => store.workSpaceSaveInfo.workSpaceId);
    const { instance } = useMsal();
    const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
    const { urlProjectId, studyShortName } = useParams();
    const [showAlertMsg, setShowAlertMsg] = useState(false);
    const [isIndeterminate,setIsIndeterminate] = useState(false);
    const [isAggregatorCheckAll, setIsAggregatorCheckAll] = useState(false);
    const [isIndeterminateCheckAll, setIsIndeterminateCheckAll] = useState(false);
    const [isTransposeChecked, setIsTransposeChecked] = useState(false);
    const [isAggregatorIndeterminate,setIsAggregatorIndeterminate] = useState(false);
    const [selectedAggreItems, setSelectedAggreItems] = useState();
    const [isAggregatorCheckboxClick, setIsAggregatorCheckboxClick] = useState(true)
    const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
    const projectStage = useSelector((state) => state.workspaceStore?.selectedProject?.projectStage);

    const projectName = useSelector(
        (state) => state.workspaceStore.selectedProject?.projectName
      );

    const [getNodeDetails , { data: nodeName, loading: nodesLoading }] = useLazyQuery(GETNODENAME, { fetchPolicy: 'network-only' })
    const [getAggregatorNode , { data: aggregatorNodeName, loading: aggregatorNodesLoading }] = useLazyQuery(GET_AGGREGATOR_NODE, { fetchPolicy: 'network-only' })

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
        if(aggregatorNodeName !== undefined){
            setSelectedAggreItems(aggregatorNodeName?.fn_get_aggregator_node_details)
        }
    },[aggregatorNodeName])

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
        const indeterminateValue = !((updatedSelectedItems.length === 0) || (updatedSelectedItems.length === initialisedNodeCB.length));
        setIsIndeterminate(indeterminateValue)
        
    }
    const onExportClick = () => {
        console.log(projectStage)
        const updatedStageName = projectStage?.name;
         const aggregatorName = selectedAggreItems?.filter((item) =>  item.selectedItem).map((item) => ({
            "aggregatorTaskInstanceId": item.aggregator_instance_id,
            "aggregatorTableId": item.aggregator_table_id,
            "aggregatorTaskInstanceName": item.aggregator_node_name,
            "isTransposeChecked": item?.selected === undefined ? false : item?.selected
         }))
        if(selectedItems.length === 0 && aggregatorName.length === 0) {
            setIsLoading(false);
            setShowAlertMsg(true);
        } 
        else {
        let payload = {
          workspaceId: workspaceId,
          projectName: projectName,
          projectPhase: updatedStageName,
          studyId: props.studyID,
          version: workSpaceSliceInfo?.majorVersion?.toString(),
          taskInstanceInfo: selectedItems,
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
        setIsIndeterminate(false);
    }
    const aggregatorCheckboxClick = (e,val)=>{
        const aggregatorNode = selectedAggreItems?.map((item) => {
            if (item?.selected === true && item?.selected !== undefined){
                setIsTransposeChecked(true)
            }    
            if(item?.aggregator_instance_id === val.aggregator_instance_id){
                return {...item, selectedItem: !item.selectedItem, selected: false}}
            else {
                 return item
            }})
        setSelectedAggreItems(aggregatorNode) 
        const updatedSelectedItems = aggregatorNode?.filter(item=> item.selectedItem).length;
        const itemSelected = aggregatorNode?.filter(item=> item.selected).length;
        setIsTransposeChecked(itemSelected > 0 && itemSelected === updatedSelectedItems);
        setIsIndeterminateCheckAll(itemSelected > 0 && itemSelected !== updatedSelectedItems);
        setIsAggregatorCheckAll(updatedSelectedItems === aggregatorNode.length);
        setIsAggregatorIndeterminate( updatedSelectedItems === aggregatorNode.length ? false : updatedSelectedItems !== 0);
        setShowAlertMsg(false);
        setIsAggregatorCheckboxClick(!(updatedSelectedItems === aggregatorNode.length || updatedSelectedItems !== 0));
    }
    const handleAggrgatorSelectAll = ()=>{
        setIsAggregatorCheckAll(!isAggregatorCheckAll);
        if(!isAggregatorCheckAll) {
            const selectBoxAll = selectedAggreItems?.map(item => {if(item?.aggregator_instance_id !== null) {
              return {...item,selectedItem: true}}})
              setSelectedAggreItems(selectBoxAll);
              setIsAggregatorCheckboxClick(false);
          } else {
            const unSelectAllAggregator = selectedAggreItems?.map(item => {if(item?.aggregator_instance_id !== null) {
                return {...item,selectedItem: false,selected: false}}})
              setSelectedAggreItems(unSelectAllAggregator);
              setIsAggregatorCheckboxClick(true);
          }
          const itemSelected = selectedAggreItems !== undefined && selectedAggreItems !== null ? selectedAggreItems?.filter(item=> item?.selectedItem).length : '';
          const checkSelected = selectedAggreItems !== null || selectedAggreItems !== undefined ? selectedAggreItems?.length !== itemSelected && itemSelected > 0 : ''
          setIsTransposeChecked(false);
          setIsIndeterminateCheckAll(checkSelected);
          setShowAlertMsg(false);
          setIsAggregatorIndeterminate(false);
    }
    const handleSingleSelect = (e,val)=>{
        const aggregatorNode = selectedAggreItems?.map((item) => {
            if(item?.aggregator_instance_id === val.aggregator_instance_id){
                return {...item, selected: !item.selected}
            }
               else {
                 return item
               }})
        setSelectedAggreItems(aggregatorNode);
        const updatedSelectedItems = aggregatorNode?.filter(item=> item.selected).length;
        const itemSelected = aggregatorNode?.filter(item=> item.selectedItem).length;
        setIsIndeterminateCheckAll(updatedSelectedItems === 0 || (itemSelected === updatedSelectedItems) ? false : aggregatorNode.length !== updatedSelectedItems);
        setIsTransposeChecked(itemSelected === updatedSelectedItems || aggregatorNode.length === updatedSelectedItems);
    }
    const handleTransposeClick = () => {
        setIsTransposeChecked(!isTransposeChecked);
        if (!isTransposeChecked) {
            const selectedTranspose = selectedAggreItems?.filter(item => item?.aggregator_instance_id !== undefined)?.map((item) => {
                if (item?.selectedItem !== undefined && item?.selectedItem === true && item?.aggregator_instance_id !== null) {
                    return { ...item, selected: true }
                } else {
                    return { ...item, selected: false }
                }
            })
            setSelectedAggreItems(selectedTranspose);
        } else {
            const diSelectedTranspose = selectedAggreItems?.map((item) => {
                if (item?.aggregator_instance_id !== null) {
                    return { ...item, selected: false }
                }})
            setSelectedAggreItems(diSelectedTranspose);
        }
       setIsIndeterminateCheckAll(false)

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
        showAlertMsg,
        isIndeterminate,
        aggregatorNodeName,
        aggregatorCheckboxClick,
        selectedAggreItems,
        aggregatorNodesLoading,
        handleAggrgatorSelectAll,
        isAggregatorCheckAll,
        handleSingleSelect,
        isIndeterminateCheckAll,
        isTransposeChecked,
        handleTransposeClick,
        isAggregatorIndeterminate,
        isAggregatorCheckboxClick,
        workSpaceNodes
    }
}

export default useExportCanvas;
import { useEffect,useState } from 'react';
import { useMutation } from "@apollo/client";
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from "react-i18next";
import { updateSource, deleteSource, increasePrecedence, decreasePrecedence, loadParameterMappings, resetRefreshParameterMappings, updateLoadingDataStatus, updateSourceColumnName } from '../store/autoBindSlice';
import { checkCircularConnection } from "@core/utilities/checkCircularConnection";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { SKIPPED_PARAMS_REASON, AGGREGATOR, INTEGRATOR, INCOMPATIBLE_DATA_TYPE } from '@core/constants';
import { GET_MAPPING_PARAMETERS_LIST } from '@core/services/dataService/workSpace/mutations';
 
const useAutoBindSources = (props) => {
    const dispatch = useDispatch();
    const [open, setOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null)
    const [hoveredRow, setHoveredRow] = useState([])
    const { workSpaceId, TargetInstance } = props;
    const [getMappingParameters, { loading: parametersLoading  }] = useMutation(GET_MAPPING_PARAMETERS_LIST, { fetchPolicy: 'no-cache' });
    const getCanvasDetails = useSelector(
        (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
      );
    const targetNodeId = useSelector((store) => store?.workspaceStore?.canvas?.selectedNode?.nodeDetails?.data?.id)
    const  targetStation = getCanvasDetails?.reactFlowInstance?.getNode(targetNodeId)?.data?.station
    const { displayErrorSnackBar } = useSnackBarService();
    const { t } = useTranslation();
    const { hasError, selectedSourceNodes, sourceSuggestions, shouldRefreshParameterMappings, appliedMappings, isDataLoading, targetColumnSuggestions } = useSelector(
        (state) => {
            const store = state.autoBindStore;
            return {
                isDataLoading: state.autoBindStore.isDataLoading,
                hasError: store.hasError || false,
                sourceSuggestions: store.sourceSuggestions || [],
                selectedSourceNodes: store.selectedSourceNodes || [],
                shouldRefreshParameterMappings: store.shouldRefreshParameterMappings || false,
                appliedMappings: store.mappings.appliedMappings || [],
                targetColumnSuggestions: store.targetColumnSuggestions || []
            }
        }
    );

    const loadParameters = () => {
        if (shouldRefreshParameterMappings) {
            dispatch(resetRefreshParameterMappings());
            dispatch(updateLoadingDataStatus(true));
            const sourceInstances = selectedSourceNodes.map((node) => {
                return {
                    "node_id": node?.sourceInstance?.nodeId,
                    "column_key": node?.sourceInstance?.type === INTEGRATOR[0] ? node?.sourceInstance?.selectedColumnKey : ''
                }
            }) || [];
            const targetValue = targetColumnSuggestions?.find(item => item.selected === true)?.key;
                getMappingParameters({
                    variables: {
                        "workspaceid": workSpaceId,
                        "target": {
                            "node_id": TargetInstance.id,
                            "column_key": TargetInstance?.type === AGGREGATOR[0] ? targetValue : ''
                        },
                        "sources": sourceInstances
                    }
                }, {
                    fetchPolicy: 'network-only'
                }).then((res) => {
                    dispatch(updateLoadingDataStatus(false));
                    const { mappings, non_applied_mappings } = res?.data?.fn_get_node_parameter_list_mapping[0] ?? [];
                    dispatch(loadParameterMappings({ appliedMappings: mappings, deletedMappings: non_applied_mappings }));
                }).catch(()=>{
                    dispatch(updateLoadingDataStatus(false));
                });
        }
    }
    useEffect(() => {
        loadParameters();
    }, [shouldRefreshParameterMappings])

    const onSourceChange = (selectedNode, precedence) => {
        const sourceNodeId = selectedNode?.id;
        const reactFlowInstance = getCanvasDetails?.reactFlowInstance;
        const allNodes = reactFlowInstance?.getNodes();
        const targetNode = allNodes?.find((node) => node?.selected);
        if (!targetNode || !sourceNodeId) {
            return;
        };
        const getAllEdges = reactFlowInstance?.getEdges();
        const newEdgeObject = {
            source: sourceNodeId.toString(),
            target: targetNodeId,
        };
 
        let NoCircularConnection = checkCircularConnection(newEdgeObject, getAllEdges);
        if(NoCircularConnection){
            dispatch(updateSource({ selectedNode, precedence }));
        } else {
            displayErrorSnackBar(t("CircularReferenceDetected"));
        };
    };
    const onDeleteSourceNode = (node) => {
        dispatch(deleteSource(node));
    }

    const onMoveUpPrecedency = (sourceInstance) => {
        dispatch(increasePrecedence(sourceInstance));
    }

    const onMoveDownPrecedency = (sourceInstance) => {
        dispatch(decreasePrecedence(sourceInstance));
    }
    const getBindingsCount = (sourceNode) => { 
        const nodeMappings = appliedMappings?.filter((node) => node.source_node_name === sourceNode.sourceInstance.label) || [];
        return nodeMappings.length
    }
    const openPrecedenceMenu = (item) => {
        switch (item.name) {
            case "MOVE_UP":
                onMoveUpPrecedency(item.source)
                break;
            case "MOVE_DOWN":
                onMoveDownPrecedency(item.source); break;
        }
    }
    /**
   *
   * @param {*} event
   * Event to display the error message on mouse hover
   */
    const onMouseHover = (event, items) => {
        let arr = items?.invaliddatabindingreason?.length ? items?.invaliddatabindingreason?.join('') : INCOMPATIBLE_DATA_TYPE
        let reasonArray = [];
            if(!reasonArray?.includes(SKIPPED_PARAMS_REASON[arr]))
                reasonArray?.push(SKIPPED_PARAMS_REASON[arr])
        setHoveredRow(reasonArray)
        setAnchorEl(event.currentTarget);
        setOpen(true);
    };
 
  /**
   *
   * @param {*} event
   * Event to hide the error message on mouse hover exit
   */
    const onMouseHoverExit = (event) => {
        setAnchorEl(event.currentTarget);
        setOpen(false);
    };

    const columnSuggestionData = (sourceNode) => {
        const sourceSelectedColumn = sourceNode.sourceInstance?.selectedColumn;
        const existingSources = selectedSourceNodes.filter((node)=>{ return node.sourceInstance?.nodeId === sourceNode.sourceInstance.nodeId}) || [];
        const existingColumns = existingSources?.map((node)=>{ return node?.sourceInstance?.selectedColumn}) || [];

        const sourceAllColumns = sourceSuggestions.find((s)=>{ return s.id === sourceNode.sourceInstance.nodeId})?.columns || [];
        const filteredColumns = sourceAllColumns.filter((al)=> !existingColumns.includes(al.sourceDisplayName)) || [];

        return filteredColumns.map(item => {
            return {
                key: item?.key,
                label: item?.sourceDisplayName,
                selected: item?.sourceDisplayName === sourceSelectedColumn
            }
        })
    }
    const handleSourceColumnChange = (selection, sourceNode) => {
        const sourceNodeName = selectedSourceNodes?.find(item => item?.sourceInstance?.label === sourceNode?.sourceInstance?.label)
        const selectedSourceColumn = selection?.label
        const selectedSourceColumnKey = selection?.key
        dispatch(updateSourceColumnName({sourceNodeName: sourceNodeName?.sourceInstance, selectedSourceColumnKey: selectedSourceColumnKey,selectedSourceColumn: selectedSourceColumn, precedence: sourceNode?.precedence}));
    }
    return {
        openPrecedenceMenu,
        getBindingsCount,
        onDeleteSourceNode,
        onSourceChange,
        hasError,
        sourceSuggestions,
        selectedSourceNodes,
        getCanvasDetails,
        targetStation,
        onMouseHover,
        onMouseHoverExit,
        anchorEl,
        open,
        hoveredRow,
        isDataLoading,
        parametersLoading,
        columnSuggestionData,
        handleSourceColumnChange
    };
};

export default useAutoBindSources;

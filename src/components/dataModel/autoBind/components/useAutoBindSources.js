import { useEffect } from 'react';
import { useLazyQuery } from "@apollo/client";
import { useSelector, useDispatch } from 'react-redux';
import { updateSource, deleteSource, increasePrecedence, decreasePrecedence, loadParameterMappings, resetRefreshParameterMappings } from '../store/autoBindSlice';
import { GET_MAPPING_PARAMETERS } from "@core/services/dataService/workSpace/queries";

const useAutoBindSources = (props) => {
    const dispatch = useDispatch();
    const { workSpaceId, TargetInstance } = props;
    const [getMappingParameters] = useLazyQuery(GET_MAPPING_PARAMETERS, { fetchPolicy: 'no-cache' });
    const getCanvasDetails = useSelector(
        (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
      );
    const targetNodeId = useSelector((store) => store?.workspaceStore?.canvas?.selectedNode?.nodeDetails?.data?.id)
    const  targetStation = getCanvasDetails?.reactFlowInstance?.getNode(targetNodeId)?.data?.station
    const { hasError, selectedSourceNodes, sourceSuggestions, shouldRefreshParameterMappings, appliedMappings } = useSelector(
        (state) => {
            const store = state.autoBindStore;
            return {
                hasError: store.hasError || false,
                sourceSuggestions: store.sourceSuggestions || [],
                selectedSourceNodes: store.selectedSourceNodes || [],
                shouldRefreshParameterMappings: store.shouldRefreshParameterMappings || false,
                appliedMappings: store.mappings.appliedMappings || []
            }
        }
    );

    const loadParameters = () => {
        if (shouldRefreshParameterMappings) {
            dispatch(resetRefreshParameterMappings());
            const sourceInstances = selectedSourceNodes.map((node) => {
                return {
                    "instance_id": node?.sourceInstance?.nodeId,
                    "precedence": node?.precedence  
                }
            }) || [];
            getMappingParameters({
                variables: {
                    "workspaceid": workSpaceId,
                    "taskinstanceid": TargetInstance.id,
                    "sourcetaskinstances": sourceInstances
                }
            }, {
                fetchPolicy: 'network-only'
            }).then((res) => {
                const { mappings, non_applied_mappings } = res?.data?.fn_get_list_mapping_parameter?.[0];
                dispatch(loadParameterMappings({ appliedMappings: mappings, deletedMappings: non_applied_mappings }));
            });
        }
    }
    useEffect(() => {
        loadParameters();
    }, [shouldRefreshParameterMappings])

    const onSourceChange = (selectedNode, precedence) => {
        dispatch(updateSource({ selectedNode, precedence }))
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
    const openPanel = (item) => {
        switch (item.name) {
            case "MOVE_UP":
                onMoveUpPrecedency(item.source)
                break;
            case "MOVE_DOWN":
                onMoveDownPrecedency(item.source); break;
        }
    }
    return {
        openPanel,
        getBindingsCount,
        onDeleteSourceNode,
        onSourceChange,
        hasError,
        sourceSuggestions,
        selectedSourceNodes,
        getCanvasDetails,
        targetStation
    };
};

export default useAutoBindSources;

import { useEffect,useState } from 'react';
import { useLazyQuery } from "@apollo/client";
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from "react-i18next";
import { updateSource, deleteSource, increasePrecedence, decreasePrecedence, loadParameterMappings, resetRefreshParameterMappings } from '../store/autoBindSlice';
import { GET_MAPPING_PARAMETERS } from "@core/services/dataService/workSpace/queries";
import { checkCircularConnection } from "@core/utilities/checkCircularConnection";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { SKIPPED_PARAMS_REASON } from '@core/constants';
 
const useAutoBindSources = (props) => {
    const dispatch = useDispatch();
    const [open, setOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null)
    const [hoveredRow, setHoveredRow] = useState([])
    const { workSpaceId, TargetInstance } = props;
    const [getMappingParameters] = useLazyQuery(GET_MAPPING_PARAMETERS, { fetchPolicy: 'no-cache' });
    const getCanvasDetails = useSelector(
        (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
      );
    const targetNodeId = useSelector((store) => store?.workspaceStore?.canvas?.selectedNode?.nodeDetails?.data?.id)
    const  targetStation = getCanvasDetails?.reactFlowInstance?.getNode(targetNodeId)?.data?.station
    const { displayErrorSnackBar } = useSnackBarService();
    const { t } = useTranslation();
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
        const sourceNodeId = selectedNode.id;
        const reactFlowInstance = getCanvasDetails?.reactFlowInstance;
        const allNodes = reactFlowInstance?.getNodes();
        const targetNode = allNodes?.find((node) => node.selected);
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
    const openPanel = (item) => {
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
   * Event to display the node information on mouse over
   */
    const handleClickInfoEnter = (event, item) => {
        // Split the string into an array
        let arr = item.invaliddatabindingreason.split(',')
        // Setting error reason based on type
        if((arr.includes(SKIPPED_PARAMS_REASON['InvalidSourceParam']) || arr.includes(SKIPPED_PARAMS_REASON['InvalidTargetParam'])) && arr.includes(SKIPPED_PARAMS_REASON['Incompatible'])){
            setHoveredRow([SKIPPED_PARAMS_REASON['MissingParamReason'],SKIPPED_PARAMS_REASON['IncompatibleTypeReason']])
        }else if((arr.includes(SKIPPED_PARAMS_REASON['InvalidSourceParam']) || arr.includes(SKIPPED_PARAMS_REASON['InvalidTargetParam'])) && !arr.includes(SKIPPED_PARAMS_REASON['Incompatible']) ){
            setHoveredRow([SKIPPED_PARAMS_REASON['MissingParamReason']])
        }else{
            setHoveredRow([SKIPPED_PARAMS_REASON['IncompatibleTypeReason']])
        }
        setAnchorEl(event.currentTarget);
        setOpen(true);
    };
 
  /**
   *
   * @param {*} event
   * Event to hide the node information on mouse exit
   */
    const handleClickInfoLeave = (event) => {
        setAnchorEl(event.currentTarget);
        setOpen(false);
    };
    return {
        openPanel,
        getBindingsCount,
        onDeleteSourceNode,
        onSourceChange,
        hasError,
        sourceSuggestions,
        selectedSourceNodes,
        getCanvasDetails,
        targetStation,
        handleClickInfoEnter,
        handleClickInfoLeave,
        anchorEl,
        open,
        hoveredRow
    };
};

export default useAutoBindSources;

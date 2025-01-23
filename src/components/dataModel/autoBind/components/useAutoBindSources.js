import {  useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLazyQuery } from "@apollo/client";
import { useSelector, useDispatch } from 'react-redux';
import { updateSource, deleteSource, increasePrecedence, decreasePrecedence, loadParameterMappings, resetRefreshParameterMappings, updateLoadingDataStatus, updateSourceColumnName, setCircularConnection, updateSubMapSuggestions } from '../store/autoBindSlice';
import { ERROR_CIRCULAR_CONNECTION, SKIPPED_PARAMS_REASON, AGGREGATOR, INTEGRATOR, INCOMPATIBLE_DATA_TYPE, NODE_TASK } from '@core/constants';
import { GET_MAPPING_PARAMETERS_LIST, GET_SUBMAPS_LIST } from '@core/services/dataService/workSpace/queries';
import useSnackBarService from '@core/utilities/useSnackBarService';
 
const useAutoBindSources = (props) => {
    const dispatch = useDispatch();
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null)
    const [hoveredRow, setHoveredRow] = useState([]);
    const [toggle, setToggle] = useState(false);
    const { workSpaceId, TargetInstance } = props;
    const { displayErrorSnackBar } = useSnackBarService();
    const [getMappingParameters, { loading: parametersLoading  }] = useLazyQuery(GET_MAPPING_PARAMETERS_LIST, { fetchPolicy: 'no-cache' });
    const [getSubMaps, { loading: subMapsLoading  }] = useLazyQuery(GET_SUBMAPS_LIST, { fetchPolicy: 'no-cache' });
    const getCanvasDetails = useSelector(
        (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
      );
    const targetNodeId = useSelector((store) => store?.workspaceStore?.canvas?.selectedNode?.nodeDetails?.data?.id)
    const selectedSubMapId = useSelector((state) => state.autoBindStore.selectedSubMapId);
    const  targetStation = getCanvasDetails?.reactFlowInstance?.getNode(targetNodeId)?.data?.station
    const { hasError, selectedSourceNodes, sourceSuggestions, shouldRefreshParameterMappings, appliedMappings, isDataLoading, targetColumnSuggestions, isSubMapChange } = useSelector(
        (state) => {
            const store = state.autoBindStore;
            return {
                isDataLoading: state.autoBindStore.isDataLoading,
                hasError: store.hasError || false,
                sourceSuggestions: store.sourceSuggestions || [],
                selectedSourceNodes: store.selectedSourceNodes || [],
                shouldRefreshParameterMappings: store.shouldRefreshParameterMappings || false,
                appliedMappings: store.mappings.appliedMappings || [],
                targetColumnSuggestions: store.targetColumnSuggestions || [],
                isSubMapChange: store.isSubMapChange,
            }
        }
    );
    const [ isSourceChanged, setIsSourceChanged ] = useState(false);

    useEffect(() => {
        // Setting autocomplete attributes dynamically
        const taskInput = document.getElementById('autoBindNodeTask-values-search-input');

        if (taskInput) taskInput.setAttribute('autocomplete', 'off');
      }, [toggle]);

  const loadParameters = () => {
    if (shouldRefreshParameterMappings || isSourceChanged) {
      dispatch(resetRefreshParameterMappings());
      dispatch(updateLoadingDataStatus(true));
      const sourceInstances = [...selectedSourceNodes]?.sort((a, b) => a?.precedence - b?.precedence)?.map((node) => {
        return {
          "node_id": node?.sourceInstance?.nodeId,
          "column_key": node?.sourceInstance?.type === INTEGRATOR[0] ? node?.sourceInstance?.selectedColumnKey : ''
        }
      }) || [];
      const targetValue = targetColumnSuggestions?.find(item => item.selected === true)?.key;
      let sourceNodeIdsString = "";
      if (selectedSourceNodes) {
        sourceNodeIdsString = [...selectedSourceNodes]?.sort((a, b) => a?.precedence - b?.precedence)?.map((node) => node.sourceInstance?.nodeId)?.
          filter(item => item !== '' && item !== null && item !== undefined)?.join(',')
      }

      const submapsPayload = {
        "workspaceId": workSpaceId,
        "sourcesJson": sourceInstances,
        "targetJson": {
          "node_id": TargetInstance?.id,
          "column_key": TargetInstance?.type === AGGREGATOR[0] ? targetValue : ''
        }
      }

      const parametersPayload = {
        "workspaceid": workSpaceId,
        "target": {
          "node_id": TargetInstance?.id,
          "column_key": TargetInstance?.type === AGGREGATOR[0] ? targetValue : ''
        },
        "sources": sourceInstances,
        "source_node_ids": `{${sourceNodeIdsString}}`,
        "p_target_node_id": TargetInstance?.id,
        "submap_id": null
      }
      if (isSubMapChange || sourceInstances.length > 1) {
        getMappingsData({ ...parametersPayload, submap_id: selectedSubMapId })
        return;
      }
      if (sourceInstances.length === 1) {
        getSubMapsData(submapsPayload, parametersPayload);
      }
    }
  }

  const getMappingsData = (parametersPayload) => {
    getMappingParameters(
      { variables: parametersPayload },
      { fetchPolicy: 'network-only' }
    ).then((res) => {
      if (res?.error?.message === ERROR_CIRCULAR_CONNECTION) {
        dispatch(setCircularConnection(true))
        displayErrorSnackBar(t("SnackBar.CircularReferenceDetected"));
        return;
      }
      dispatch(setCircularConnection(false))
      dispatch(updateLoadingDataStatus(false));
      const { mappings, non_applied_mappings } = res?.data?.fn_get_node_parameter_list_mapping[0] ?? [];
      dispatch(loadParameterMappings({ appliedMappings: mappings, deletedMappings: non_applied_mappings }));
    })
      .catch(() => {
        dispatch(updateLoadingDataStatus(false));
        displayErrorSnackBar(t("SnackBar.APIErrorMeesage"));
      })
      .finally(() => {
        setIsSourceChanged(false);
      });
  }

  const getSubMapsData = (submapsPayload, parametersPayload) => {
    getSubMaps(
      { variables: submapsPayload },
      { fetchPolicy: 'network-only' }
    ).then((res) => {
      const response = res?.data?.fn_get_autobind_submap_list[0];
      const submapid = response?.default_submap_id;
      dispatch(updateSubMapSuggestions(response))
      getMappingsData({ ...parametersPayload, submap_id: submapid })
    })
    .catch(() => {
      displayErrorSnackBar(t("SnackBar.APIErrorMeesage"));
    });
  }


    useEffect(() => {
        if(shouldRefreshParameterMappings && !isSourceChanged)
            loadParameters();
        }, [shouldRefreshParameterMappings]);

    const onSourceChange = (selectedNode, precedence) => {
        setIsSourceChanged(true);
        const sourceNodeId = selectedNode?.id;

        if (!sourceNodeId) {
            return;
        };
        // the node object directly seems to be un-serializable due to the label elemnt (which is a react element)
        // observed this issue in local, but somehow not on deployed dev? 
        // explicitly setting the label object to be null, so that it can be passed via dispatch without problems
        const serializableSelectedNode = { ...selectedNode, label: null };
        dispatch(updateSource({ selectedNode: serializableSelectedNode, precedence }));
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
    const isIntegratorSelection = sourceNode?.sourceInstance?.selectedColumn !== ""; 
    let count = 0;
    if(sourceNode?.sourceInstance?.type === NODE_TASK || (sourceNode?.sourceInstance?.type === INTEGRATOR[0] && isIntegratorSelection)){
        const sourceNodeId = sourceNode?.sourceInstance?.nodeId; 
        const column = sourceNode?.sourceInstance?.selectedColumnKey; 
        count = appliedMappings?.reduce((acc, map) => { 
            if (map?.sourcenodeid === sourceNodeId) { 
                if (!isIntegratorSelection || (isIntegratorSelection && (map?.source_param_path?.split('.')[0] === column || map?.source_param_path === null))) { 
                    return acc + 1; 
                } 
            } 
                return acc; 
            }, 0);              
        }
        return count || 0;
    }; 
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
        let arr = items?.invaliddatabindingreason?.length ? items?.invaliddatabindingreason : [INCOMPATIBLE_DATA_TYPE]
        let reasonArray = [];
        arr.forEach(item => {
            let reasonValue = SKIPPED_PARAMS_REASON[item];
            if(reasonValue && !reasonArray?.includes(item)) {
                reasonArray?.push(reasonValue)
            }
        })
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
    const sourceSuggestionsData = (sourceNode) => {
        const sourceAllColumns = sourceSuggestions.find((s)=>{ return s.id === sourceNode.sourceInstance.nodeId})?.columns || [];
        return sourceAllColumns?.map(item => {
            return {
            key: item?.key,
            label: item?.sourceDisplayName,
            selected: sourceNode.sourceInstance?.selectedColumn === item?.sourceDisplayName
            }
        })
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
        subMapsLoading,
        columnSuggestionData,
        handleSourceColumnChange,
        setToggle,
        sourceSuggestionsData,
    };
};

export default useAutoBindSources;

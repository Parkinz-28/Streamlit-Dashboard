import {  useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLazyQuery } from "@apollo/client";
import { useSelector, useDispatch } from 'react-redux';
import { updateSource, deleteSource, increasePrecedence, decreasePrecedence, loadParameterMappings, resetRefreshParameterMappings, updateLoadingDataStatus, updateSourceColumnName, setCircularConnection, updateSubMapSuggestions } from '../store/autoBindSlice';
import { ERROR_CIRCULAR_CONNECTION, AGGREGATOR } from '@core/constants';
import { GET_MAPPING_PARAMETERS_LIST, GET_SUBMAPS_LIST } from '@core/services/dataService/workSpace/queries';
import useSnackBarService from '@core/utilities/useSnackBarService';
import { sourceTypes } from '@core/enums';
 
const useAutoBindSources = (props) => {
    const dispatch = useDispatch();
    const { t } = useTranslation();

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
          "column_key": node?.sourceInstance?.type === sourceTypes.integrator ? node?.sourceInstance?.selectedSubKey : '',
          "group_key": node?.sourceInstance?.type === sourceTypes.mmnt ? node?.sourceInstance?.selectedSubKey : ''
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
    const sourceNodeId = sourceNode?.sourceInstance?.nodeId;
    const columnOrGroupKey = sourceNode?.sourceInstance?.selectedSubKey;
    let count = 0;

    if (sourceNode?.sourceInstance?.type === sourceTypes.task) {
      count = appliedMappings?.filter((p) => p?.sourcenodeid === sourceNodeId)?.length || 0
    }

    if (sourceNode?.sourceInstance?.type === sourceTypes.mmnt || sourceNode?.sourceInstance?.type === sourceTypes.integrator) {
      count = appliedMappings?.filter((p) => p?.sourcenodeid === sourceNodeId && p?.source_sub_key?.toString() === columnOrGroupKey?.toString())?.length || 0
    }
    return count;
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
   
    const handleSourceColumnChange = (selection, sourceNode) => {
        const sourceNodeName = selectedSourceNodes?.find(item => item?.sourceInstance?.label === sourceNode?.sourceInstance?.label)
        const selectedSubValue = selection?.label
        const selectedSubKey = selection?.key
        dispatch(updateSourceColumnName({sourceNodeName: sourceNodeName?.sourceInstance, selectedSubKey, selectedSubValue, precedence: sourceNode?.precedence}));
    }
    const sourceSuggestionsData = (sourceNode) => {
        const sourceAllColumns = sourceSuggestions.find((s)=>{ return s.id === sourceNode.sourceInstance.nodeId})?.columns || [];
        return sourceAllColumns?.map(item => {
            return {
            key: item?.key,
            label: item?.sourceDisplayName,
            selected: sourceNode.sourceInstance?.selectedSubValue === item?.sourceDisplayName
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
        isDataLoading,
        parametersLoading,
        subMapsLoading,
        handleSourceColumnChange,
        setToggle,
        sourceSuggestionsData,
    };
};

export default useAutoBindSources;

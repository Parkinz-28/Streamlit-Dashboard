
import { createSlice } from "@reduxjs/toolkit";
import { NODE_TASK, INTEGRATOR } from "@core/constants";
const initialState = {
    isDataLoading: false,
    openAutobind: false,
    canAddSource: true,
    includeAutoSaveDraft: false,
    shouldRefreshParameterMappings: false,
    sourceSuggestions: [],
    selectedSourceNodes: [],
    mappings: {
        appliedMappings: [],
        deletedMappings: []
    },
    hasError: false,
    submitCallBackFunc: null,
    autoBindIconClicked: false,
    captureColumnOnIconClick: null,
    targetColumnSuggestions: [],
    selectedTargetColumn: null,
    isCircularConnection: false,
    subMapSuggestions: null,
    selectedSubMapId: null,
    isSubMapChange: false
};
const hasAnySources = (state) => {
    // checking the if the node type is task and has suggestions
    const hasTaskSuggestions = [...state.sourceSuggestions]?.filter((suggestion) => suggestion?.type === NODE_TASK)
        .filter((task) => !state.selectedSourceNodes?.some((item) => item?.sourceInstance?.label === task?.label)) || []

    let allIntegratorsColumnCount = 0;
    let allSelectedIntegratorsColumnCount = 0;

    // checking node type is integrator
    const allIntegrators = [...state.sourceSuggestions]?.filter((suggestion) => suggestion?.type === INTEGRATOR[0])
    if (allIntegrators?.length > 0) {
        allIntegratorsColumnCount = allIntegrators?.reduce((acc, item) => acc + item?.columns?.length, 0) // getting the total number of columns count
    }

    //checking the selected column count of type integrator
    const allSelectedIntegrators = [...state.selectedSourceNodes]?.filter((suggestion) => suggestion?.sourceInstance?.type === INTEGRATOR[0])
    if (allSelectedIntegrators?.length) {
        allSelectedIntegratorsColumnCount = allSelectedIntegrators?.filter((item) => item?.selectedColumn !== '')?.length // getting the count of the selected column from dropdown
    }
    const isSourceColumNotSelected = allSelectedIntegrators?.some(item => item.sourceInstance.selectedColumn === '')
     
    // if allIntegratorsColumnCount > allSelectedIntegratorsColumnCount means Add Source button is enabled
    // meaning there are still some columns to be selected if user wants to
    const hasAnyPendingColumns = allIntegratorsColumnCount > allSelectedIntegratorsColumnCount;

    if (isSourceColumNotSelected) {
      return false;
    } else {
      return hasTaskSuggestions?.length > 0 || hasAnyPendingColumns;
    }
};
const hasAnyEmptySource = (state) => {
    const emptySource = state.selectedSourceNodes.find((node)=> node.sourceInstance === null);
    return emptySource === undefined || emptySource === null;
};

const updateTargetColumnSelection = (state, selectedColumn) => {
    const selectedTargetColumn = state.targetColumnSuggestions.find(item => item.label === selectedColumn)
    if(selectedTargetColumn) {
        selectedTargetColumn.selected = true
    }
}

const resetTargetColumn = (state) => {
    state.targetColumnSuggestions.map(item => {
        item.selected = false
    })
} 
const updateParametersMappingState = (state,value) =>{
    state.shouldRefreshParameterMappings = value
    if(state.shouldRefreshParameterMappings){
        state.selectedSubMapId = null;
        state.isSubMapChange = null;
        state.subMapSuggestions = null;
    }
}

const setSelectedSubmap = (submaps, selectedId) => {
    const result = submaps?.map((suggestion) => {
        const isSelected = suggestion.key === selectedId;
        return {
            ...suggestion,
            selected: isSelected
        }
    })
    return result;
}

const canTriggerParameters = (state) => {
    let isSourceValid = false;
    let isTargetValid = !state.targetColumnSuggestions?.length;
    // check if any sources selected
    if (state.selectedSourceNodes.length) {
        //source node validation
        const tempSourceNodes = state.selectedSourceNodes.map((node) => {
            let isValid = false;
            switch (node?.sourceInstance?.type) {
                case NODE_TASK: isValid = true; break;
                case INTEGRATOR[0]: isValid = node.sourceInstance.selectedColumn.length > 0; break;
            }
            //add isValid flag to existing object temporarily 
            return { ...node, isValid }
        })
        isSourceValid = tempSourceNodes.every(item => item.isValid === true)
    }

    //target node validation
    if(state.targetColumnSuggestions.length){
        isTargetValid = state.targetColumnSuggestions.find(item => item.selected === true)?.selected || false;
    }

    updateParametersMappingState(state,(isSourceValid && isTargetValid));
}
export const autoBindSlice = createSlice({
    name: "autoBindStore",
    initialState,
    reducers: {
        updateLoadingDataStatus: (state,action) => {
            state.isDataLoading = action.payload;
        },
        displayAutoBind: (state, action) => { 
            const { includeAutoSaveDraft, callBackFunc, selectedTargetColumn } = action.payload;
            state.includeAutoSaveDraft = includeAutoSaveDraft; 
            state.submitCallBackFunc = callBackFunc;
            state.openAutobind = true; 
            if(selectedTargetColumn) {
                updateTargetColumnSelection(state, selectedTargetColumn)
            }
        },
        closeAutoBind: (state) => {
            state.openAutobind = false;
            state.includeAutoSaveDraft = false;
            state.selectedSourceNodes = [];
            state.sourceSuggestions = [];
            state.canAddSource = true;
            updateParametersMappingState(state,false);
            state.mappings = {
                appliedMappings: [],
                deletedMappings: []
            },
            state.hasError = false;
            state.autoBindIconClicked = false;
            resetTargetColumn(state);
            state.subMapSuggestions = null;
            state.selectedSubMapId = null;
        },
        loadSourceSuggestions: (state, action) => {
            state.sourceSuggestions = action.payload;
        },
        loadSourceDetails: (state, action) => {
            const {suggestions, selectedNode} = action.payload || [];
            state.sourceSuggestions = [];
            suggestions?.forEach((node) => {
                if(node?.source_node_id !== parseInt(selectedNode?.nodeDetails?.data?.id)) {
                    state.sourceSuggestions.push({
                        type: node?.source_type,
                        id: node?.source_node_id,
                        label: node?.source_node_name,
                        status: node?.source_current_status,
                        columns: node?.columns
                    });
                }
            });
            if (suggestions.length > 0) {
                state.selectedSourceNodes = [{
                    sourceInstance: null,
                    precedence: 1
                }];
            }
            state.canAddSource = false;
        },
        addNewSource: (state) => {
            const currentPrecedence = state.selectedSourceNodes.reduce((max, current) => Math.max(max, current.precedence), 0);
            state.selectedSourceNodes = [...state.selectedSourceNodes,
            {
                sourceInstance: null,
                precedence: currentPrecedence + 1
            }];
            state.canAddSource = false;
        },
        updateSource: (state, action) => {
            const { selectedNode, precedence } = action.payload;
            //clear old records/data before update with new source selection only from single source node
            if (state.selectedSourceNodes.length === 1) {
                state.subMapSuggestions = null;
                state.mappings.appliedMappings = [];
                state.mappings.deletedMappings = [];
            }
            state.selectedSourceNodes.forEach((node) => {
                if (node.precedence === precedence) {
                    node.sourceInstance = {
                        nodeId: selectedNode.id,
                        type: selectedNode.type,
                        status: selectedNode.status,
                        label: selectedNode?.searchValue || "",
                        selected: false,
                        selectedColumn: ''
                    }
                }
            })
           
            canTriggerParameters(state)
            state.canAddSource = hasAnySources(state);
            state.hasError = false;
            
        },
        deleteSource: (state, action) => {
            state.selectedSourceNodes = state.selectedSourceNodes.filter((node) => node.precedence !== action.payload.precedence);
            state.selectedSourceNodes.forEach((node) => {
                if (node.precedence > action.payload.precedence) {
                    node.precedence = node.precedence - 1;
                }
            })
            state.canAddSource = hasAnyEmptySource(state);
            canTriggerParameters(state);
            if (state.selectedSourceNodes.length === 0) {
                state.selectedSourceNodes = [{
                    sourceInstance: null,
                    precedence: 1
                }];
                state.canAddSource = false;
            }
            state.hasError={};
           
        },
        increasePrecedence: (state, action) => {
            const currentPrecedence = action.payload.precedence;
            const currentSource = state.selectedSourceNodes.find((node) => node.precedence === currentPrecedence)
            const prevSource = state.selectedSourceNodes.find((node) => node.precedence === currentPrecedence - 1)
            prevSource.precedence = prevSource.precedence + 1;
            currentSource.precedence = currentSource.precedence - 1;
            canTriggerParameters(state);
        },
        decreasePrecedence: (state, action) => {
            const currentPrecedence = action.payload.precedence;
            const currentSource = state.selectedSourceNodes.find((node) => node.precedence === currentPrecedence)
            const nextSource = state.selectedSourceNodes.find((node) => node.precedence === currentPrecedence + 1)
            nextSource.precedence = nextSource.precedence - 1;
            currentSource.precedence = currentSource.precedence + 1;
            canTriggerParameters(state);
        },
        
        resetRefreshParameterMappings: (state) => {
            updateParametersMappingState(state,false);
        },
        loadParameterMappings: (state, action) => {
            const { appliedMappings, deletedMappings } = action.payload;
            state.mappings.appliedMappings = appliedMappings || [];
            state.mappings.deletedMappings = deletedMappings?.sort((a, b) => a?.precedence - b?.precedence) || [];
        },
        deleteParameter: (state, action) => {
            const deleteMapping = action.payload;
            state.mappings.appliedMappings = state.mappings.appliedMappings.filter((map) =>
                map.target_param_key != deleteMapping.target_param_key
            )
            if (state.mappings?.deletedMappings?.length > 0) {
                const nextmapping = state.mappings.deletedMappings
                    .find((map) => map.target_param_key === deleteMapping.target_param_key
                        && map.precedence > deleteMapping.precedence)

                if (nextmapping) {
                    state.mappings.appliedMappings = [...state.mappings.appliedMappings, nextmapping];
                }
            }
            state.mappings.deletedMappings = [...state.mappings?.deletedMappings, deleteMapping];
        },
        validateSources: (state) => {
            if (state.sourceSuggestions.length === 0) {
                state.hasError = true;
            }
            const hasAnyUnSelectedSource = state.selectedSourceNodes.find((node) => node.sourceInstance === null) || false;
            if (hasAnyUnSelectedSource) {
                state.hasError = true;
            }
        },
        setErrorState: (state, action) => {
            const {sourceSuggestionError, targetSuggestionError, columnSuggestionError } = action.payload
            state.hasError = {
                sourceError: sourceSuggestionError,
                targetError: targetSuggestionError,
                columnSourceError: columnSuggestionError
            };
        },
        resetAutoBind: (state) => {
            state = { ...initialState };
        },
        loadTargetDetails: (state, action) => {
            const suggestions = action.payload || [];
            state.targetColumnSuggestions = suggestions?.map((node) => {
                return {
                    type: "aggregator",
                    key: node?.key,
                    label: node?.sourceDisplayName,
                    selected: false
                };
            }) || [];
        },
        updateSourceColumnName: (state, action) => {
            const { sourceNodeName, selectedSourceColumn,selectedSourceColumnKey, precedence } = action.payload; 
            const selectedSource = state.selectedSourceNodes.find((column) => column?.sourceInstance?.nodeId === sourceNodeName?.nodeId && column?.precedence === precedence);
            if(selectedSource?.sourceInstance) {
            selectedSource.sourceInstance.selectedColumn = selectedSourceColumn
            selectedSource.sourceInstance.selectedColumnKey = selectedSourceColumnKey
            canTriggerParameters(state)
            }
            state.hasError = {};
            state.canAddSource = hasAnySources(state)
        },
        updateTargetColumn: (state, action) => {
            const targetColumn = action.payload;
            const prevSelection = state.targetColumnSuggestions?.find((column) => column?.selected === true);
            if (prevSelection) {
                prevSelection.selected = false;
            }
            if (targetColumn) {
                const selectedColumn = state.targetColumnSuggestions?.find((column) => column?.label === targetColumn?.label);
                selectedColumn.selected = true;
            }
            canTriggerParameters(state);
            state.hasError = {};
        },
        setCircularConnection: (state, action) => {
            state.isCircularConnection = action.payload;
        },
        updateSubMapSuggestions: (state, action) => {
            const { default_submap_id, submaps } = action.payload;
            const converted = submaps?.map((suggestion) => {
                return {
                    key: +suggestion?.submap_id,
                    label: suggestion?.submap_name,
                    selected: false
                }
            })
            state.selectedSubMapId = state?.isSubMapChange ? null : default_submap_id
            state.subMapSuggestions = setSelectedSubmap(converted, default_submap_id);
        },
        updateSubMapSelection: (state, action) => {
            state.selectedSubMapId = action.payload
            state.isSubMapChange = true;
            state.subMapSuggestions = setSelectedSubmap(state.subMapSuggestions,action.payload);
            state.shouldRefreshParameterMappings = true;
        }
    }
});

export const {
    updateTargetColumn,
    updateLoadingDataStatus,
    displayAutoBind,
    closeAutoBind,
    loadSourceSuggestions,
    loadSourceDetails,
    addNewSource,
    updateSource,
    deleteSource,
    increasePrecedence,
    decreasePrecedence,
    loadParameterMappings,
    deleteParameter,
    validateSources,
    setErrorState,
    resetRefreshParameterMappings,
    loadTargetDetails,
    updateSourceColumnName,
    setCircularConnection,
    updateSubMapSuggestions,
    updateSubMapSelection
} = autoBindSlice.actions;

export default autoBindSlice.reducer;

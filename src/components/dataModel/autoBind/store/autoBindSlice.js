
import { createSlice } from "@reduxjs/toolkit";
import { NODE_TASK } from "@core/constants";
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
    selectedTargetColumn: null
};
const hasAnySources = (state) => {
    const suggestions = [...state.sourceSuggestions]
        .filter((node) => !state.selectedSourceNodes.some((item) => item.sourceInstance?.label === node?.label)) || []
    return suggestions.length > 0
};
const hasAnyEmptySource = (state) => {
    const emptySource = state.selectedSourceNodes.find((node)=> node.sourceInstance === null);
    return emptySource === undefined || emptySource === null;
};

const updateTargetColumnSelection = (state, selectedColumn) => {
    const selectedTargetColumn = state.targetColumnSuggestions.find(item => item.label === selectedColumn)
    selectedTargetColumn.selected = true
}

const resetTargetColumn = (state) => {
    state.targetColumnSuggestions.map(item => {
        item.selected = false
    })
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
            state.shouldRefreshParameterMappings = false;
            state.mappings = {
                appliedMappings: [],
                deletedMappings: []
            },
                state.hasError = false;
                state.autoBindIconClicked = false;
                resetTargetColumn(state)
        },
        loadSourceSuggestions: (state, action) => {
            state.sourceSuggestions = action.payload;
        },
        loadSourceDetails: (state, action) => {
            const {suggestions, selectedNode} = action.payload || [];
            state.sourceSuggestions = [];
            suggestions?.forEach((node) => {
                if(node?.source_node_name !== selectedNode?.nodeDetails?.data?.label) {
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
            state.canAddSource = hasAnySources(state);
            if(selectedNode?.type === NODE_TASK) {
            state.shouldRefreshParameterMappings = true;
            }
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
            state.shouldRefreshParameterMappings = true;
            if (state.selectedSourceNodes.length === 0) {
                state.selectedSourceNodes = [{
                    sourceInstance: null,
                    precedence: 1
                }];
                state.canAddSource = false;
            }
            state.hasError={}
        },
        increasePrecedence: (state, action) => {
            const currentPrecedence = action.payload.precedence;
            const currentSource = state.selectedSourceNodes.find((node) => node.precedence === currentPrecedence)
            const prevSource = state.selectedSourceNodes.find((node) => node.precedence === currentPrecedence - 1)
            prevSource.precedence = prevSource.precedence + 1;
            currentSource.precedence = currentSource.precedence - 1;
            state.shouldRefreshParameterMappings = true;
        },
        decreasePrecedence: (state, action) => {
            const currentPrecedence = action.payload.precedence;
            const currentSource = state.selectedSourceNodes.find((node) => node.precedence === currentPrecedence)
            const nextSource = state.selectedSourceNodes.find((node) => node.precedence === currentPrecedence + 1)
            nextSource.precedence = nextSource.precedence - 1;
            currentSource.precedence = currentSource.precedence + 1;
            state.shouldRefreshParameterMappings = true;
        },
        refreshParameterMappings: (state) => {
            state.shouldRefreshParameterMappings = true;
        },
        resetRefreshParameterMappings: (state) => {
            state.shouldRefreshParameterMappings = false;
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
            const { sourceNodeName, selectedSourceColumn, precedence } = action.payload; 
            const selectedSource = state.selectedSourceNodes.find((column) => column?.sourceInstance?.nodeId === sourceNodeName?.nodeId && column?.precedence === precedence);
            if(selectedSource?.sourceInstance) {
            selectedSource.sourceInstance.selectedColumn = selectedSourceColumn
            state.shouldRefreshParameterMappings = true;
            }
            state.hasError = {};
        },
        updateTargetColumn:(state,action)=>{
            const targetColumn = action.payload;
           const prevSelection = state.targetColumnSuggestions.find((column)=> column.selected === true); 
           if(prevSelection){
               prevSelection.selected = false;
           }
            const selectedColumn = state.targetColumnSuggestions.find((column)=> column.label === targetColumn.label);
            selectedColumn.selected = true;
           state.shouldRefreshParameterMappings = true;
           state.hasError = {};
        },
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
} = autoBindSlice.actions;

export default autoBindSlice.reducer;

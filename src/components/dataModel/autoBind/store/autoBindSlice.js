
import { createSlice } from "@reduxjs/toolkit";
const initialState = {
    isDataLoading: false,
    isVectorsRemovedByAutoBind: false,
    open: false,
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
    submitCallBackFunc: null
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
export const autoBindSlice = createSlice({
    name: "autoBindStore",
    initialState,
    reducers: {
        makeVectorsDirty:(state)=>{
            state.isVectorsRemovedByAutoBind = true;
        },
        resetIsVectorsRemovedByAutoBind: (state) => {
            state.isVectorsRemovedByAutoBind = false;
        },
        updateLoadingDataStatus: (state,action) => {
            state.isDataLoading = action.payload;
        },
        displayAutoBind: (state, action) => { 
            const { includeAutoSaveDraft, callBackFunc } = action.payload;
            state.includeAutoSaveDraft = includeAutoSaveDraft; 
            state.submitCallBackFunc = callBackFunc;
            state.open = true; 
        },
        closeAutoBind: (state) => {
            state.open = false;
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
        },
        loadSourceSuggestions: (state, action) => {
            state.sourceSuggestions = action.payload;
        },
        loadSourceDetails: (state, action) => {
            const suggestions = action.payload || [];
            state.sourceSuggestions = [];
            suggestions?.forEach((node) => {
                state.sourceSuggestions.push({
                    type: "task",
                    id: node?.source_task_instance_id,
                    label: node?.source_node_name,
                    taskId: node?.target_task_id,
                    status: node?.source_current_status,
                });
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
                    }
                }
            })
            state.canAddSource = hasAnySources(state);
            state.shouldRefreshParameterMappings = true;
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
            state.mappings.deletedMappings = deletedMappings || [];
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
            state.hasError = action.payload;
        },
        resetAutoBind: (state) => {
            state = { ...initialState };
        }
    }
});

export const {
    makeVectorsDirty,
    resetIsVectorsRemovedByAutoBind,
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
    resetRefreshParameterMappings
} = autoBindSlice.actions;

export default autoBindSlice.reducer;

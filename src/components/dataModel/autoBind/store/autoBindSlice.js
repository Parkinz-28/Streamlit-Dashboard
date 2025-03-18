
import { createSlice } from "@reduxjs/toolkit";
import { sourceTypes } from "@core/enums";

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
 
const hasAnyUnSelectedSources = (state) => {
    if(hasAnyEmptySource(state)){
        return false;
    }
    const removeElements = (arr,elementsToRemove,removeBy) =>{
        return arr.filter((item)=> !elementsToRemove.includes(item?.[removeBy])) || []
    }
    const removeNonTasks = (allSources) =>{
        const selectedNonTasks = state.selectedSourceNodes.filter((selection)=> (selection?.sourceInstance?.type === sourceTypes.integrator || selection?.sourceInstance?.type === sourceTypes.mmnt)) || [];
        const nonTaskIds = [];
        selectedNonTasks.forEach((item) =>  {
            const isExists = nonTaskIds.find((node) => node.nodeId === item.sourceInstance?.nodeId) || false
            if(!isExists)
                nonTaskIds.push({
                nodeId: item?.sourceInstance?.nodeId,
                sourceType: item?.sourceInstance?.type
            })
        })

        nonTaskIds.forEach((node)=>{
            const selectedSource = state.selectedSourceNodes.filter((selection)=> selection?.sourceInstance?.nodeId ===  node.nodeId )
            const selectedSourceSubkeys = selectedSource.map((item)=> item?.sourceInstance?.selectedSubKey)
            let source = allSources.find((item)=> item.id === node.nodeId)
            let elements = source.columns;
            if(node.sourceType === sourceTypes.mmnt){ elements = source.groups} 
            const filteredElements = removeElements(elements,selectedSourceSubkeys,'key')
            if(node.sourceType === sourceTypes.mmnt){  source.groups = filteredElements} 
            if(node.sourceType === sourceTypes.integrator){  source.columns = filteredElements}
            if(filteredElements.length === 0){
                allSources = removeElements(allSources,[node.nodeId],'id')
            } 
        })
        return allSources;
    }
 
    let allSources = JSON.parse(JSON.stringify(state.sourceSuggestions));
    const selectedTasks = state.selectedSourceNodes.filter((selection)=> selection?.sourceInstance?.type === sourceTypes.task ) || [];
    const tasksToRemove = selectedTasks.map((item)=> item?.sourceInstance?.nodeId)
   
    allSources = removeElements(allSources,tasksToRemove,'id')
     
    allSources = removeNonTasks(allSources)

    return allSources.length > 0;
};
const hasAnyEmptySource = (state) => {
    const hasEmpty = state.selectedSourceNodes.find((node)=> node.sourceInstance === null);
    if(hasEmpty){
        return true;
    }

    const hasEmptySubKeys = state.selectedSourceNodes.find((item)=> (item.sourceInstance?.type === sourceTypes.integrator || item.sourceInstance?.type === sourceTypes.mmnt ) && item.sourceInstance.selectedSubValue === '');
    return hasEmptySubKeys;
};

const updateTargetColumnSelection = (state, selectedSubValue) => {
    const selectedTargetColumn = state.targetColumnSuggestions.find(item => item.label === selectedSubValue)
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
      const sourceType = node?.sourceInstance?.type;
			let isValid = false;
 
      switch (sourceType) {
        case sourceTypes.task: 
          isValid = true; 
          break;
        case sourceTypes.mmnt:
        case sourceTypes.integrator:
          isValid = node.sourceInstance.selectedSubValue.length > 0;
          break;
      }
			//add isValid flag to existing object temporarily 
			return { ...node, isValid }
		})
		isSourceValid = tempSourceNodes.every(item => item.isValid === true)
	}

	//target node validation
	if (state.targetColumnSuggestions.length) {
		isTargetValid = state.targetColumnSuggestions.find(item => item.selected === true)?.selected || false;
	}

	updateParametersMappingState(state, (isSourceValid && isTargetValid));
}
const getSourceType = (node)=>{
    if(node?.columns?.length > 0){ return sourceTypes.integrator }
    if(node?.groups?.length > 0){ return sourceTypes.mmnt }
    return sourceTypes.task; 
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
                        type: getSourceType(node),
                        id: node?.source_node_id,
                        label: node?.source_node_name,
                        status: node?.source_current_status,
                        columns: node?.columns,
                        groups: node?.groups,
                        icon: node?.task?.node_icons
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
                        icon: selectedNode.icon,
                        label: selectedNode?.searchValue || "",
                        selected: false,
                        selectedSubValue: '' 
                    }
                }
            })
           
            canTriggerParameters(state)
            state.canAddSource =  hasAnyUnSelectedSources(state);
            state.hasError = false;
            
        },
        deleteSource: (state, action) => {
            state.selectedSourceNodes = state.selectedSourceNodes.filter((node) => node.precedence !== action.payload.precedence);
            state.selectedSourceNodes.forEach((node) => {
                if (node.precedence > action.payload.precedence) {
                    node.precedence = node.precedence - 1;
                }
            })
            state.canAddSource = !hasAnyEmptySource(state);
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
            const { sourceNodeName, selectedSubValue,selectedSubKey, precedence } = action.payload; 
            const selectedSource = state.selectedSourceNodes.find((column) => column?.sourceInstance?.nodeId === sourceNodeName?.nodeId && column?.precedence === precedence);
            if(selectedSource?.sourceInstance) {
            selectedSource.sourceInstance.selectedSubValue = selectedSubValue
            selectedSource.sourceInstance.selectedSubKey = selectedSubKey
            canTriggerParameters(state)
            }
            state.hasError = {};
            state.canAddSource = hasAnyUnSelectedSources(state)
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

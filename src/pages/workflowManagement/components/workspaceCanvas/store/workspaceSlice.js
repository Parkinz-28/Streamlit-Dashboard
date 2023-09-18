import { createSlice } from "@reduxjs/toolkit";
import PropTypes from "prop-types";
import { initialStatePropTypes } from './initialState.proptypes';
import jsonLogic from "json-logic-js-enhanced";
import { getValidationRuleErrors } from "core/utilities/dataModelUtilities";
const initialState = {
    reactFlowInstance: null,
    selectedProject: null,
    selectedStudy: null,
    selectedDropDownVersion: "",
    showVersionPopup: false,
    majorVersion: null,
    stages: [],
    selectedVersion: null,
    versionClose: false,
    workspaceId: null,
    getNextNodeId: "",
    isCanvasDirty: true,
    canvas: {
        workSpace: {
            Nodes: [],
            Edges: [],
            stageName: null,
            study_id: null,
            workspaceId: null,
            viewport: {},
            nextNodeId: 1,
        },
        selectedTextNode: null,
        selectedNode: null || {
            nodeDetails: null,
            isVectorValidationRequired: false,
            Input: {
                IsInputDirty: false,
                Input_jsonb: null,
            },
            Output: null,
            InputMetadata: null,
            taskNodeStatus: ""
        },
        textNode: {
            fontSize: "",
            textValue: "",
        }
    },
    copiedNodeId: null,
    copiedTextId: null,
    initialClickedData: {
        isDrawerClicked: false,
        isTextLabelClicked: false,
        isStageClicked: false,
        isNodeClicked: false,
        isStudyClicked: false,
        isNodeRightClicked: false,
        isIntregtorClick: false,
        isAggregatorPanel: false,
    },
    contextPosition: {},
    nodeContextStatus: false,
    paneContextStatus: false
};

PropTypes.checkPropTypes(
    initialStatePropTypes,
    initialState,
    "prop",
    "initialState"
);

export const workspaceSlice = createSlice({
    name: "workspaceStore",
    initialState,
    reducers: {
        setSelectedNodeDetails: (state, action) => {
            state.canvas.selectedNode.nodeDetails = action.payload;
        },
        updateTaskDetails: (state, action) => {
            state.canvas.selectedNode.Input.Input_jsonb = action.payload.in_jsonb;
            state.canvas.selectedNode.Output = action.payload.out_jsonb;
            state.canvas.selectedNode.InputMetadata = action.payload.in_metadata || {};
            state.canvas.selectedNode.isVectorValidationRequired = action.payload.is_vector_validation;
        },
        setControlPanelDirty: (state, action) => {
            state.canvas.selectedNode.Input.IsInputDirty = action.payload;
        },
        updateControlPanelValues: (state, action) => {
            const { groupKey, parameterKey, valueKey, updateKey, value } = action.payload
            state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][valueKey][updateKey] = value;
            state.canvas.selectedNode.Input.IsInputDirty = true
            const errors = getValidationRuleErrors(state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][valueKey],state.canvas.selectedNode.isVectorValidationRequired);
            if(errors){
                state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][valueKey]['errors'] = [...errors];
            }
            else{
                delete state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][valueKey]['errors']
            }
            if (state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][valueKey]?.rules?.length > 0) {
                state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][valueKey]?.rules?.forEach(
                    (rule) => {
                        let result = jsonLogic.apply(rule?.condition, { value: value });
                        rule.target.map((item) => {
                            if (item.match(/\./g).length === 3) {
                                const [updatingGroupKey, updatingParameterKey, updatingValueKey, updatedKey] = item.split(".");
                                state.canvas.selectedNode.Input.Input_jsonb[updatingGroupKey][updatingParameterKey][updatingValueKey][updatedKey] = result;
                                if (!result && state.canvas.selectedNode.Input.Input_jsonb[updatingGroupKey][updatingParameterKey][updatingValueKey].ui_type === "Textbox") {
                                    state.canvas.selectedNode.Input.Input_jsonb[updatingGroupKey][updatingParameterKey][updatingValueKey].value = "";
                                }
                            } else {
                                const [updatingGroupKey, updatingParameterKey, updatingValueKey, ...restValues] = item.split(".")
                                state.canvas.selectedNode.Input.Input_jsonb[updatingGroupKey][updatingParameterKey][updatingValueKey].validation_rules[0].condition.IsRequired = result;
                            }
                        });
                    }
                );
            }
            if (state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][valueKey]?.validation_rules?.length > 0) {
                state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][valueKey]?.validation_rules?.forEach((validationRule) => {
                    // if()
                })
            }
        },
        updatedBindingValueInControlPanel: (state, action) => {
            const { groupKey, parameterKey, valueKey, updateKey, value } = action.payload
            state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][valueKey][updateKey] = value.value;
            state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][valueKey]["unit_conversion"] = value.unit_conversion;
            state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][valueKey]["isBinding"] = true;
            state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][valueKey]["isVectorGenerated"] = false;
            state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][valueKey]["isFormulaGenerated"] = false;
        },
        updateFormulaVariablesInControlPanel: (state, action) => {
            for (const key in action.payload) {
                if (action.payload[key].formula !== null) {
                    state.canvas.selectedNode.Input.Input_jsonb["inputs"][key]["value"]["isBinding"] = false;
                    state.canvas.selectedNode.Input.Input_jsonb["inputs"][key]["value"]["isVectorGenerated"] = false;
                    state.canvas.selectedNode.Input.Input_jsonb["inputs"][key]["value"]["isFormulaGenerated"] = true;
                    state.canvas.selectedNode.Input.Input_jsonb["inputs"][key]["value"]["value"] = action.payload[key].formula;
                } else {
                    if (state.canvas.selectedNode.Input.Input_jsonb["inputs"][key]["value"]["isFormulaGenerated"]) {
                        state.canvas.selectedNode.Input.Input_jsonb["inputs"][key]["value"]["isFormulaGenerated"] = false;
                        state.canvas.selectedNode.Input.Input_jsonb["inputs"][key]["value"]["value"] = "";
                    }
                }
            }
        },
        resetSelectedNode: (state, action) => {
            state.canvas.selectedNode = {
                nodeDetails: {},
                Input: {
                    IsInputDirty: false,
                    Input_jsonb: {},
                },
                Output: {},
                InputMetadata: {},
                taskNodeStatus: ""
            }
        },
        setWorkSpaceData: (state, action) => {
            const { Nodes, Edges, stageName, study_id, viewport, workspaceId, nextNodeId } = action.payload;
            state.canvas.workSpace = { Nodes, Edges, stageName, study_id, viewport, workspaceId, nextNodeId };
        },
    },
});

export const {
    setSelectedNodeDetails,
    updateTaskDetails,
    setControlPanelDirty,
    updateControlPanelValues,
    updatedBindingValueInControlPanel,
    updateFormulaVariablesInControlPanel,
    resetSelectedNode,
    setWorkSpaceData
} = workspaceSlice.actions;

export default workspaceSlice.reducer;

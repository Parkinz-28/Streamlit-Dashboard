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

const DisableAllParameters = (obj) => {
    for (const key in obj) {
        if(obj[key]?.type === 'Group'){
            DisableAllParameters(obj[key]);
        }
        if(obj[key]?.type === 'Parameter'){
            for (const pkey in obj[key]) {
                if (typeof obj[key][pkey] === "object" && !Array.isArray(obj[key][pkey])) {
                    if(obj[key][pkey].hasOwnProperty('isEnabled')){
                        obj[key][pkey]['isEnabled'] = false;
                    }
                }
            }
        }
    }
    return obj;
};

export const workspaceSlice = createSlice({
    name: "workspaceStore",
    initialState,
    reducers: {
        loadProjectDetails: (state, action) => {
            const { projectId, groupName, studyName, projectName, studies, projectStatus } =
              action.payload;
            state.selectedProject = {
              projectId,
              groupName,
              studyName,
              projectName,
              studies,
              projectStatus
            };
          },
        setSelectedNodeDetails: (state, action) => {
            state.canvas.selectedNode.nodeDetails = action.payload;
        },
        updateTaskDetails: (state, action) => {
            let newInputPayload=action.payload.in_jsonb;
            const shouldDisable = state.selectedProject?.projectStatus === 'ARCHIVED'; // TODO: check isProjectArchieved || Executing || Queued ....
            if(shouldDisable) {
                newInputPayload = DisableAllParameters(action.payload.in_jsonb);
            }
            state.canvas.selectedNode.Input.Input_jsonb = newInputPayload;
            state.canvas.selectedNode.Output = action.payload.out_jsonb;
            state.canvas.selectedNode.InputMetadata = action.payload.in_metadata || {};
            state.canvas.selectedNode.isVectorValidationRequired = action.payload.is_vector_validation;
        },
        setControlPanelDirty: (state, action) => {
            state.canvas.selectedNode.Input.IsInputDirty = action.payload;
        },
        updateControlPanelValues: (state, action) => {
            const { groupKey, parameterKey, valueKey, updateKey, value } = action.payload
            const keyObject = state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][valueKey];
            keyObject[updateKey] = value;
            state.canvas.selectedNode.Input.IsInputDirty = true
            const errors = getValidationRuleErrors(keyObject,state.canvas.selectedNode.isVectorValidationRequired);
            if(errors){
                keyObject['errors'] = [...errors];
            }
            else{
                delete keyObject['errors']
            }
            if (keyObject?.rules?.length > 0) {
                keyObject?.rules?.forEach(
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
            if (keyObject?.validation_rules?.length > 0) {
                keyObject?.validation_rules?.forEach((validationRule) => {
                    // if()
                })
            }
        },
        updatedBindingValueInControlPanel: (state, action) => {
            const { groupKey, parameterKey, valueKey, updateKey, value } = action.payload
            const keyObject = state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][valueKey];
            keyObject[updateKey] = value.value;
            keyObject["unit_conversion"] = value.unit_conversion;
            keyObject["isBinding"] = true;
            keyObject["isVectorGenerated"] = false;
            keyObject["isFormulaGenerated"] = false;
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
    loadProjectDetails,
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

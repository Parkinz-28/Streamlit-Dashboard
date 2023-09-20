import { createSlice } from "@reduxjs/toolkit";
import PropTypes from "prop-types";
import { initialStatePropTypes } from "./initialState.proptypes";
import jsonLogic from "json-logic-js-enhanced";
import { getValidationRuleErrors } from "core/utilities/dataModelUtilities";
const initialState = {
  shouldTriggerCalculation: false,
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
      taskNodeStatus: "",
    },
    textNode: {
      fontSize: "",
      textValue: "",
    },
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
  paneContextStatus: false,
};

PropTypes.checkPropTypes(
  initialStatePropTypes,
  initialState,
  "prop",
  "initialState"
);

const DisableAllParameters = (obj) => {
  for (const key in obj) {
    if (obj[key]?.type === "Group") {
      DisableAllParameters(obj[key]);
    }
    if (obj[key]?.type === "Parameter") {
      for (const pkey in obj[key]) {
        if (
          typeof obj[key][pkey] === "object" &&
          !Array.isArray(obj[key][pkey])
        ) {
          if (obj[key][pkey].hasOwnProperty("isEnabled")) {
            obj[key][pkey]["isEnabled"] = false;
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
      const {
        projectId,
        groupName,
        studyName,
        projectName,
        studies,
        projectStatus,
      } = action.payload;
      state.selectedProject = {
        projectId,
        groupName,
        studyName,
        projectName,
        studies,
        projectStatus,
      };
    },
    setSelectedNodeDetails: (state, action) => {
      state.canvas.selectedNode.nodeDetails = action.payload;
    },
    updateTaskDetails: (state, action) => {
      let newInputPayload = action.payload.in_jsonb;
      const shouldDisable = state.selectedProject?.projectStatus === "ARCHIVED"; // TODO: check isProjectArchieved || Executing || Queued ....
      if (shouldDisable) {
        newInputPayload = DisableAllParameters(action.payload.in_jsonb);
      }
      state.canvas.selectedNode.Input.Input_jsonb = newInputPayload;
      state.canvas.selectedNode.Output = action.payload.out_jsonb;
      state.canvas.selectedNode.InputMetadata =
        action.payload.in_metadata || {};
      state.canvas.selectedNode.isVectorValidationRequired =
        action.payload.is_vector_validation;
    },
    setControlPanelDirty: (state, action) => {
      state.canvas.selectedNode.Input.IsInputDirty = action.payload;
    },
    updateControlPanelValues: (state, action) => {
      const { groupKey, parameterKey, valueKey, updateKey, value } =
        action.payload;
      const paramObject =
        state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey];
      paramObject[valueKey][updateKey] = value;
      state.canvas.selectedNode.Input.IsInputDirty = true;
      const errors = getValidationRuleErrors(
        paramObject[valueKey],
        state.canvas.selectedNode.isVectorValidationRequired
      );
      if (errors) {
        paramObject["errors"] = [...errors];
      } else {
        delete paramObject["errors"];
      }
      if (paramObject[valueKey]?.rules?.length > 0) {
        paramObject[valueKey]?.rules?.forEach((rule) => {
          let result = jsonLogic.apply(rule?.condition, { value: value });
          rule.target.map((item) => {
            if (item.match(/\./g).length === 3) {
              const [
                updatingGroupKey,
                updatingParameterKey,
                updatingValueKey,
                updatedKey,
              ] = item.split(".");
              state.canvas.selectedNode.Input.Input_jsonb[updatingGroupKey][
                updatingParameterKey
              ][updatingValueKey][updatedKey] = result;
              if (
                !result &&
                state.canvas.selectedNode.Input.Input_jsonb[updatingGroupKey][
                  updatingParameterKey
                ][updatingValueKey].ui_type === "Textbox"
              ) {
                state.canvas.selectedNode.Input.Input_jsonb[updatingGroupKey][
                  updatingParameterKey
                ][updatingValueKey].value = "";
              }
            } else {
              const [
                updatingGroupKey,
                updatingParameterKey,
                updatingValueKey,
                ...restValues
              ] = item.split(".");
              state.canvas.selectedNode.Input.Input_jsonb[updatingGroupKey][
                updatingParameterKey
              ][updatingValueKey].validation_rules[0].condition.IsRequired =
                result;
            }
          });
        });
      }
    },
    updateArresterTableData:(state,action) => {
      const {selectedRecord,general_inputs}=action.payload;
      state.canvas.selectedNode.Input.Input_jsonb = setModelPathValue(state.canvas.selectedNode.Input.Input_jsonb, 'general_inputs', general_inputs)
      state.canvas.selectedNode.Input.Input_jsonb = setModelPathValue(state.canvas.selectedNode.Input.Input_jsonb, 'inserted_values.Arrester_Table.value.value', JSON.stringify(selectedRecord))
      state.canvas.selectedNode.Input.Input_jsonb = setModelPathValue(state.canvas.selectedNode.Input.Input_jsonb, 'inserted_values.Arrester_Table.value.isEnabled', true)
      state.canvas.selectedNode.Input.Input_jsonb = setModelPathValue(state.canvas.selectedNode.Input.Input_jsonb, 'inserted_values.Arrester_Table.isArresterTable', true)
    },
    updatedBindingValueInControlPanel: (state, action) => {
      const { groupKey, parameterKey, valueKey, updateKey, value } =
        action.payload;
      const keyObject =
        state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][
          valueKey
        ];
      keyObject[updateKey] = value.value;
      keyObject["unit_conversion"] = value.unit_conversion;
      keyObject["isBinding"] = true;
      keyObject["isVectorGenerated"] = false;
      keyObject["isFormulaGenerated"] = false;
    },
    updateFormulaVariablesInControlPanel: (state, action) => {
      for (const key in action.payload) {
        if (action.payload[key].formula !== null) {
          state.canvas.selectedNode.Input.Input_jsonb["inputs"][key]["value"][
            "isBinding"
          ] = false;
          state.canvas.selectedNode.Input.Input_jsonb["inputs"][key]["value"][
            "isVectorGenerated"
          ] = false;
          state.canvas.selectedNode.Input.Input_jsonb["inputs"][key]["value"][
            "isFormulaGenerated"
          ] = true;
          state.canvas.selectedNode.Input.Input_jsonb["inputs"][key]["value"][
            "value"
          ] = action.payload[key].formula;
        } else {
          if (
            state.canvas.selectedNode.Input.Input_jsonb["inputs"][key]["value"][
              "isFormulaGenerated"
            ]
          ) {
            state.canvas.selectedNode.Input.Input_jsonb["inputs"][key]["value"][
              "isFormulaGenerated"
            ] = false;
            state.canvas.selectedNode.Input.Input_jsonb["inputs"][key]["value"][
              "value"
            ] = "";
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
        taskNodeStatus: "",
      };
    },
    setWorkSpaceData: (state, action) => {
      const {
        Nodes,
        Edges,
        stageName,
        study_id,
        viewport,
        workspaceId,
        nextNodeId,
      } = action.payload;
      state.canvas.workSpace = {
        Nodes,
        Edges,
        stageName,
        study_id,
        viewport,
        workspaceId,
        nextNodeId,
      };
    },
    initiateCalculation: (state, action) => {
      const hasAnyError = updateAllParameterErrors(
        state.canvas.selectedNode.Input.Input_jsonb,
        state.canvas.selectedNode.isVectorValidationRequired
      );
      state.canvas.selectedNode.Input.IsInputDirty = hasAnyError;
      if (!hasAnyError) {
        state.shouldTriggerCalculation = true;
      }
    },
    removeBindingValueInControlPanel: (state, action) => {
      const { groupKey, parameterKey, valueKey, updateKey, value } =
        action.payload;
      const keyObject =
        state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][
          valueKey
        ];
      keyObject[updateKey] = "";
      keyObject["isBinding"] = false;
      keyObject["isVectorGenerated"] = false;
      keyObject["isFormulaGenerated"] = false;
      delete keyObject["unit_conversion"];
    },
    resetCalculationTrigger: (state, action) => {
      state.shouldTriggerCalculation = false
    },
    updateSelectedNodeInputDetails: (state, action) => {
      state.canvas.selectedNode.Input.Input_jsonb = action.payload;
    },
  },
});

const updateAllParameterErrors = (obj, isVectorValidationRequired) => {
  let hasAnyError = false;
  for (const key in obj) {
    if (obj[key]?.type === "Group") {
      const groupObj = obj[key];
      for (const pkey in groupObj) {
        const pObj = groupObj[pkey];
        if (pObj?.type === "Parameter") {
          for (const vkey in pObj) {
            if (typeof pObj[vkey] === "object" && !Array.isArray(pObj[vkey])) {
              if (
                pObj[vkey].hasOwnProperty("isEnabled") &&
                pObj[vkey].hasOwnProperty("validation_rules")
              ) {
                const errors = getValidationRuleErrors(
                  pObj[vkey],
                  isVectorValidationRequired
                );
                if (errors?.length) {
                  pObj["errors"] = [...errors];
                  if (!hasAnyError) {
                    hasAnyError = true;
                  }
                } else {
                  delete pObj["errors"];
                }
              }
            }
          }
        }
      }
    }
  }

  return hasAnyError;
};

const setModelPathValue = (model, path, newValue) => {
  const [firstKey, ...remainingKeys] = path.split('.')
  return {
    ...model,
    [firstKey]: remainingKeys.length
      ? setModelPathValue(model[firstKey], remainingKeys.join('.'), newValue)
      : newValue
  }
}

export const {
  loadProjectDetails,
  setSelectedNodeDetails,
  updateTaskDetails,
  setControlPanelDirty,
  updateControlPanelValues,
  updatedBindingValueInControlPanel,
  updateFormulaVariablesInControlPanel,
  resetSelectedNode,
  setWorkSpaceData,
  initiateCalculation,
  removeBindingValueInControlPanel,
  resetCalculationTrigger,
  updateSelectedNodeInputDetails,
  updateArresterTableData
} = workspaceSlice.actions;

export default workspaceSlice.reducer;

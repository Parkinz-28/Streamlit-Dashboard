import { createSlice } from "@reduxjs/toolkit";
import PropTypes from "prop-types";
import { initialStatePropTypes } from "./initialState.proptypes";
import jsonLogic from "json-logic-js-enhanced";
import {
  updateAllParameterErrors,
  setModelPathValue,
  DisableAllParameters,
  handleErrors,
  updateBindingErrors,
  updateErrorsWhileDeletion,
  isSameObjects,
  isSame
} from "./store.utils";
import { DEFAULTVECTORTABNAME, EMPTY_VAL, NULL_BINDING, EventType } from "core/constants";
import { convertBindingValueToString } from "core/utilities/misc";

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
  isPublished: false,
  getNextNodeId: "",
  isCanvasDirty: true,
  confirmtionModalPopup: null,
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
      nodeDetails: {},
      isVectorValidationRequired: false,
      Input: {
        IsInputDirty: false,
        isAggregatorPanelDirty: false,
        isInputsHasAnyValidationErrors: false,
        Input_jsonb: {},
        default_Value: {},
      },
      Output: {},
      InputMetadata: {
        aliases: {},
        vectorGeneratorSource: {
          [DEFAULTVECTORTABNAME]: {},
        },
        formulas: {
          variables: [],
          SIPL: {},
          LIPL: {},
        },
      },
      nodeStatus: "",
      OutputToggle: false,
      PreviousOutput: {},
      OutputCopy: {},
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
  setNavigationNode: {},
  setAggrigatorPannelState:null,
  selectedNodeId:"",
  nodeDeleted:false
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
      let metaDataDetails =
        action?.payload?.in_metadata &&
        Object.keys(action?.payload?.in_metadata).length
          ? action.payload.in_metadata
          : {
              aliases: {},
              vectorGeneratorSource: {
                [DEFAULTVECTORTABNAME]: {},
              },
              formulas: {
                variables: [],
                SIPL: {},
                LIPL: {},
              },
            };
      const shouldDisable = state.selectedProject?.projectStatus === "ARCHIVED"; // TODO: check isProjectArchieved || Executing || Queued ....
      if (shouldDisable) {
        newInputPayload = DisableAllParameters(action.payload.in_jsonb);
      }
      state.canvas.selectedNode.Input.isInputsHasAnyValidationErrors = false;
      state.canvas.selectedNode.Input.Input_jsonb = newInputPayload;
      state.canvas.selectedNode.Input.IsInputDirty = false;
      state.canvas.selectedNode.Output = action.payload.out_jsonb;
      state.canvas.selectedNode.OutputCopy = action.payload.out_jsonb;
      state.canvas.selectedNode.PreviousOutput =
        action.payload.prev_execution_out_jsonb;
      state.canvas.selectedNode.OutputToggle = false;
      state.canvas.selectedNode.InputMetadata = metaDataDetails;
      state.canvas.selectedNode.isVectorValidationRequired =
        action.payload.is_vector_validation;
      state.canvas.selectedNode.Input.default_Value =
        action.payload.default_value || {};
      if (
        Object.keys(action.payload.default_value || {}).length &&
        state.canvas.selectedNode.nodeDetails.data.taskId in
          action.payload.default_value
      ) {
        for (const key in action.payload.default_value[
          state.canvas.selectedNode.nodeDetails.data.taskId
        ]) {
          const [groupKey, parameterKey, valueKey, updateValue] =
            key.split(".");
          state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][
            valueKey
          ][updateValue] =
            action.payload.default_value[
              state.canvas.selectedNode.nodeDetails.data.taskId
            ][key];
        }
      }
      if (
        !shouldDisable &&
        state?.canvas?.selectedNode?.InputMetadata?.aliases &&  Object.keys(state?.canvas?.selectedNode?.InputMetadata?.aliases).length
      ) {
        const hasAnyError = updateBindingErrors(
          state.canvas.selectedNode.Input.Input_jsonb,
          state.canvas.selectedNode.isVectorValidationRequired,
          state.canvas.selectedNode
        );
        state.canvas.selectedNode.Input.isInputsHasAnyValidationErrors =
          hasAnyError;
      }
    },
    setControlPanelDirty: (state, action) => {
      state.canvas.selectedNode.Input.IsInputDirty = action.payload;
    },
    setAggregatorPanelDirty: (state, action) => {
      state.canvas.selectedNode.Input.isAggregatorPanelDirty = action.payload;
    },
    updateControlPanelValues: (state, action) => {
      const { groupKey, parameterKey, valueKey, updateKey, value, eventType} =
        action.payload;
      const paramObject =
        state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey];
        state.canvas.selectedNode.Input.IsInputDirty = true;
      const inputString = Array.isArray(paramObject[valueKey][updateKey]) ? convertBindingValueToString(paramObject[valueKey][updateKey]) : paramObject[valueKey][updateKey]
      if (!isSame(inputString, value)) {
        paramObject[valueKey][updateKey] = value;
      }
      if (paramObject[valueKey]?.ui_type === "Textbox" && (eventType === EventType.Blur || eventType === EventType.Submit)) {
        handleErrors(
          paramObject,
          valueKey,
          state.canvas.selectedNode,
          parameterKey
        );
      }
      if (paramObject[valueKey]?.rules?.length) {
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
                state.canvas.selectedNode.Input.Input_jsonb[updatingGroupKey][
                  updatingParameterKey
                ][updatingValueKey]["isBinding"] = false;
                delete state.canvas.selectedNode.Input.Input_jsonb[
                  updatingGroupKey
                ][updatingParameterKey].errors;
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
    updateArresterTableData: (state, action) => {
      const { selectedRecord, general_inputs, sipl_and_lipl_inputs, inputMetaData, isDirty } =
        action.payload;
      state.canvas.selectedNode.Input.Input_jsonb = setModelPathValue(
        state.canvas.selectedNode.Input.Input_jsonb,
        "general_inputs",
        general_inputs
      );
      state.canvas.selectedNode.Input.Input_jsonb = setModelPathValue(
        state.canvas.selectedNode.Input.Input_jsonb,
        "sipl_and_lipl_inputs",
        sipl_and_lipl_inputs
      );
      state.canvas.selectedNode.Input.Input_jsonb = setModelPathValue(
        state.canvas.selectedNode.Input.Input_jsonb,
        "inserted_values.Arrester_Table.value.value",
        JSON.stringify(selectedRecord)
      );
      state.canvas.selectedNode.Input.Input_jsonb = setModelPathValue(
        state.canvas.selectedNode.Input.Input_jsonb,
        "inserted_values.Arrester_Table.isArresterTable",
        true
      );
      state.canvas.selectedNode.Input.IsInputDirty = isDirty;
      state.canvas.selectedNode.InputMetadata.aliases = inputMetaData?.aliases
    },
    updatedBindingValueInControlPanel: (state, action) => {
      const {
        groupKey,
        parameterKey,
        valueKey,
        updateKey,
        value,
        metaDataKey,
        aliasesData,
      } = action.payload;
      const keyObject =
        state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][
          valueKey
        ];
      keyObject[updateKey] = value.value;
      keyObject["unit_conversion"] = value.unit_conversion;
      keyObject["isBinding"] = true;
      keyObject["isVectorGenerated"] = false;
      keyObject["isFormulaGenerated"] = false;
      state.canvas.selectedNode.InputMetadata.aliases[metaDataKey] =
        aliasesData;
      state.canvas.selectedNode.Input.IsInputDirty = true;
      const paramObject =
        state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey];
      handleErrors(
        paramObject,
        valueKey,
        state.canvas.selectedNode,
        parameterKey
      );
    },
    removeBindingValueInControlPanel: (state, action) => {
      const { groupKey, parameterKey, valueKey, updateKey, valueToBeDeleted } =
        action.payload;
      const keyObject =
        state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][
          valueKey
        ];
      keyObject[updateKey] = "";
      keyObject["isBinding"] = false;
      keyObject["isVectorGenerated"] = false;
      keyObject["isFormulaGenerated"] = false;
      state.canvas.selectedNode.Input.IsInputDirty = true;
      delete keyObject["unit_conversion"];
      delete state.canvas.selectedNode.InputMetadata.aliases[valueToBeDeleted];
      delete state.canvas.selectedNode.Input.Input_jsonb[groupKey][
        parameterKey
      ]["errors"];
      const hasAnyError = updateErrorsWhileDeletion(
        state.canvas.selectedNode.Input.Input_jsonb,
      );
      state.canvas.selectedNode.Input.isInputsHasAnyValidationErrors =
        hasAnyError;    
    },
    updateFormulaVariablesInControlPanel: (state, action) => {
      const { formulaExpressions, formulaVariables, aliasesData } =
        action.payload;
      const metaDataObject = state.canvas.selectedNode.InputMetadata;
      const inputObject = state.canvas.selectedNode.Input.Input_jsonb;
      metaDataObject.formulas.SIPL = {};
      metaDataObject.formulas.LIPL = {};
      metaDataObject.formulas.variables = formulaVariables;
      metaDataObject.aliases = aliasesData;
      state.canvas.selectedNode.Input.IsInputDirty = true;
      formulaExpressions?.forEach((e) => {
        if (e?.expression !== null) {
          const objectKey = e.expression;
          metaDataObject.formulas[objectKey] = {
            value: e?.error === NULL_BINDING ? EMPTY_VAL : e?.value,
            key: e?.expression,
            errors: e?.error === NULL_BINDING ? null : e?.error,
            formula: e?.formula,
          };
        }
      });
      for (const key in metaDataObject.formulas) {
        if (
          "formula" in metaDataObject.formulas[key] &&
          metaDataObject.formulas[key].formula !== null
        ) {
          const paramObject = inputObject["inputs"][key];
          inputObject["inputs"][key]["value"]["isBinding"] = false;
          inputObject["inputs"][key]["value"]["isVectorGenerated"] = false;
          inputObject["inputs"][key]["value"]["isFormulaGenerated"] = true;
          inputObject["inputs"][key]["value"]["value"] =
            metaDataObject.formulas[key].formula;
          handleErrors(paramObject, "value", state.canvas.selectedNode, key);
        } else {
          if (
            key !== "variables" &&
            inputObject["inputs"][key]["value"]["isFormulaGenerated"]
          ) {
            inputObject["inputs"][key]["value"]["isFormulaGenerated"] = false;
            inputObject["inputs"][key]["value"]["value"] = "";
          }
        }
      }
    },
    resetSelectedNode: (state, action) => {
      state.canvas.selectedNode = {
        ...state.canvas.selectedNode,
        isVectorValidationRequired: false,
        Input: {
          IsInputDirty: false,
          Input_jsonb: {},
          default_Value: {},
          isInputsHasAnyValidationErrors: false,
        },
        Output: {},
        InputMetadata: {
          aliases: {},
          vectorGeneratorSource: {
            [DEFAULTVECTORTABNAME]: {},
          },
          formulas: {
            variables: [],
            SIPL: {},
            LIPL: {},
          },
        },
        nodeStatus: "",
        OutputToggle: false,
        PreviousOutput: {},
        OutputCopy: {},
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
      state.canvas.selectedNode.OutputToggle = false;
      const hasAnyError = updateAllParameterErrors(
        state.canvas.selectedNode.Input.Input_jsonb,
        state.canvas.selectedNode.isVectorValidationRequired,
        state.canvas.selectedNode
      );
      state.canvas.selectedNode.Input.isInputsHasAnyValidationErrors =
        hasAnyError;
      if (!hasAnyError) {
        state.shouldTriggerCalculation = true;
      }
    },
    resetCalculationTrigger: (state, action) => {
      state.shouldTriggerCalculation = false;
    },
    updateSelectedNodeInputDetails: (state, action) => {
      state.canvas.selectedNode.Input.Input_jsonb = action.payload;
    },
    updateToggleView: (state, action) => {
      state.canvas.selectedNode.OutputToggle = action.payload;
      if (action.payload) {
        state.canvas.selectedNode.Output =
          state.canvas.selectedNode.PreviousOutput;
      } else {
        state.canvas.selectedNode.Output = state.canvas.selectedNode.OutputCopy;
      }
    },
    setNodeExecutionStatus: (state, action) => {
      state.canvas.selectedNode.nodeStatus = action.payload;
    },
    updateVectorDetailsInInput: (state, action) => {
      const { input, inputMetaData } = action.payload;
      if(!isSameObjects(input,state.canvas.selectedNode.Input.Input_jsonb)){
        state.canvas.selectedNode.Input.Input_jsonb = input;
        state.canvas.selectedNode.InputMetadata.aliases = inputMetaData?.aliases;
        state.canvas.selectedNode.InputMetadata.vectorGeneratorSource =
          inputMetaData.vectorGeneratorSource;
        state.canvas.selectedNode.Input.IsInputDirty = true;
      }
    },
    addingNodeToWorkspace: (state, action) => {
      state.canvas.workSpace.Nodes.push(action.payload);
    },
    removingNodeInWorkspace: (state, action) => {
      state.canvas.workSpace.Nodes = action.payload;
    },
    setInitialNodesData: (state, action) => {
      state.canvas.workSpace.Nodes = action.payload;
    },
    confirmtionModalPopup: (state, action) => {
      state.confirmtionModalPopup = action.payload;
    },
    updateIsPublished: (state, action) => {
      state.isPublished = action.payload;
    },
    checkErrorOnSaveDraft: (state, action) => {
      const cleanedInput = action.payload
      const hasAnyError = updateErrorsWhileDeletion(cleanedInput);
      state.canvas.selectedNode.Input.isInputsHasAnyValidationErrors =
        hasAnyError;
    },
    updateNavigationNodeDetails: (state, action) => {
      state.setNavigationNode = action.payload;
    },
    setAggrigatorPannelState: (state, action) => {
      state.setAggrigatorPannelState = action.payload;
    },
    setselectedNodeId:(state,action)=>{
      state.selectedNodeId=action.payload;
    },
    setnodeDeleted:(state,action)=>{
      state.nodeDeleted=action.payload;
    }
  },
});

export const {
  loadProjectDetails,
  setSelectedNodeDetails,
  updateTaskDetails,
  setControlPanelDirty,
  setAggregatorPanelDirty,
  updateControlPanelValues,
  updatedBindingValueInControlPanel,
  updateFormulaVariablesInControlPanel,
  resetSelectedNode,
  setWorkSpaceData,
  initiateCalculation,
  removeBindingValueInControlPanel,
  resetCalculationTrigger,
  updateSelectedNodeInputDetails,
  updateArresterTableData,
  updateToggleView,
  setNodeExecutionStatus,
  updateVectorDetailsInInput,
  addingNodeToWorkspace,
  setInitialNodesData,
  confirmtionModalPopup,
  removingNodeInWorkspace,
  updateIsPublished,
  setAggrigatorPannelState,
  checkErrorOnSaveDraft,
  updateNavigationNodeDetails,
  setselectedNodeId,
  setnodeDeleted
} = workspaceSlice.actions;

export default workspaceSlice.reducer;

import { createSlice } from "@reduxjs/toolkit";
import PropTypes from "prop-types";
import { initialStatePropTypes } from "./initialState.proptypes";
import {
  addKeyToPath,
  updateAllParameterErrors,
  setModelPathValue,
  handleErrors,
  updateBindingErrors,
  updateErrorsWhileDeletion,
  isSame,
  loopingOverRules,
  getValueByPath,
  generateLookUpJson,
  getNavigationDetails,
  isCTLModulationParameter
} from "./store.utils";
import { deleteKeyFromPath, handleTSERules } from "./tse.utils";
import { DEFAULTVECTORTABNAME, EMPTY_VAL, NULL_BINDING, EventType, MODEL_KEYS,FORMULA, EMPTY_VALUE, VALUE, VARIABLES, ARCHIVED,
 PARAMETER_KEY_MAX,PARAMETER_KEY_MIN,PARAMETER_KEY_STEP,PARAMETER_KEY_Q,PARAMETER_KEY_P, CONTEXT_CLICKED_FLAG ,TSE_CONTROL_PANEL
 } from "@core/constants";
import { convertBindingValueToString } from "@core/utilities/misc";
import { isDimensionsAllowed } from "@core/utilities/dataModelUtilities";
import { wrapAlias } from "@core/utilities/metaDataUtilities";
import { taskExecutionStatus } from "@core/enums";

const ctlOperatingPoint = [PARAMETER_KEY_MAX,PARAMETER_KEY_MIN,PARAMETER_KEY_STEP,PARAMETER_KEY_Q,PARAMETER_KEY_P];
const getOperatingPoint = (parameterKey)=>{
  if(ctlOperatingPoint.includes(parameterKey)) return parameterKey;
  return null;
}

const initialState = {
  IsBannerSettingDirty: false,
  OperatingPoint: null,
  shouldTriggerCalculation: false,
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
  stationData:[],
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
    selectedNode: {
      latestVersionAvailable: "",
      recalculationNeeded: false,
      triggerSaveControlPanel: false,
      nodeDetails: {},
      Input: {
        IsInputDirty: false,
        isAggregatorPanelDirty: false,
        isInputsHasAnyValidationErrors: false,
        Input_jsonb: {},
        default_Value: {},
        numberOfFiles: 0
      },
      Output: {},
      InputMetadata: {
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
      panelNavigationData:[],
      possibleSources: {},
      taskDetails: {},
      isVectorValidationRequired: false,
      showOutputToggle: false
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
  nodeDeleted:false,
  arresterError: false,
  showVectorGenerator: false,
  saveDraftStatus: false,
  isProjectConfigClicked: false,
  currentProjectStatus: '',
  openOutdatedContextPopup: false,
  isEyeCanvasPublished: false,
  assetList: [],
  isContextOutdated: false,     //For canvas obselete
  isPanelOpen: false,
  nodeStatusObject: {},
  outdatedPopup: false,
  workspaceOutdated: false,
  isTaskUpgradeInProgress: false,
  batchUpgradeProgress: '',
  nodeMetaStatus: {},        //Storing isRecalculationNeeded, invalid for each task instance id,
  nodeDeletedSourcesMap: {}    //Storing deletedSources id for each task instance id,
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
    autoSaveDraft: (state) => {
      state.canvas.selectedNode.triggerSaveControlPanel = true
    },
    resetAutoSaveDraft: (state) => {
      state.canvas.selectedNode.triggerSaveControlPanel = false
    },
    loadProjectDetails: (state, action) => {
      const {
        projectId,
        groupName,
        studyName,
        projectName,
        studies,
        projectStatus,
        visibility,
        shortName,
        projectStage
      } = action.payload;
      state.selectedProject = {
        projectId,
        groupName,
        studyName,
        projectName,
        studies,
        projectStatus,
        visibility,
        shortName,
        projectStage
      };
    },
    showVectorGenerator:(state)=>{
      state.showVectorGenerator = true;
    },
    hideVectorGenerator:(state)=>{
      state.showVectorGenerator = false;
    },
    setSelectedNodeDetails: (state, action) => {
      state.canvas.selectedNode.nodeDetails = action.payload;
    },
    updateTaskDetails: (state, action) => {
      let newInputPayload = action.payload.in_data_model;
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
              sources: [],
              nodeAliases: {}
            };
      //Currently handling this in UI but incase if it doesn't work need to use the below code.
      // const shouldDisable = state.selectedProject?.projectStatus === "ARCHIVED"; // TODO: check isProjectArchieved || Executing || Queued ....
      // if (shouldDisable) {
      //   newInputPayload = DisableAllParameters(action.payload.in_data_model);
      // }
      if (action.payload.additional_configuration?.isFileEstimationRequired && newInputPayload?.operating_points) {
        state.OperatingPoint = ctlOperatingPoint[0]
      }
      state.nodeStatusObject[action.payload.task_instance_id] = action.payload.current_status;
      state.canvas.selectedNode.recalculationNeeded = action.payload.task_instance?.is_recalculation_needed
      state.canvas.selectedNode.Input.initInputValues = action.payload.in_jsonb;
      state.canvas.selectedNode.Input.initOutputValue = action.payload.out_jsonb;
      state.canvas.selectedNode.taskDetails = action.payload.task;
      state.canvas.selectedNode.isVectorValidationRequired = action.payload?.is_vector_validation ?? false;
      state.canvas.selectedNode.showOutputToggle = (action.payload?.prev_execution_status === taskExecutionStatus.Success && (action.payload?.current_status === taskExecutionStatus.New || action.payload?.current_status === taskExecutionStatus.Draft || action.payload?.current_status === taskExecutionStatus.Cancelled));
      state.canvas.selectedNode.Input.isInputsHasAnyValidationErrors = false;
      state.canvas.selectedNode.Input.Input_jsonb = newInputPayload;
      state.canvas.selectedNode.panelNavigationData = getNavigationDetails(newInputPayload);
      state.canvas.selectedNode.Input.IsInputDirty = false;
      state.canvas.selectedNode.Output = action.payload.out_data_model;
      state.canvas.selectedNode.OutputCopy = action.payload.out_data_model;
      state.canvas.selectedNode.study_resource_group_id = action.payload.task.study_resource_group_id;
      state.canvas.selectedNode.PreviousOutput =
        action.payload.prev_execution_out_jsonb;
      state.canvas.selectedNode.OutputToggle = false;
      state.canvas.selectedNode.InputMetadata = metaDataDetails;
      state.canvas.selectedNode.additional_configuration =
        action.payload.additional_configuration;
      state.canvas.selectedNode.Input.default_Value =
        action.payload.default_value ||  {};
      state.canvas.selectedNode.latestVersionAvailable = action.payload.upgrade_available?.latest_version ?? "";
      if (
        state?.canvas?.selectedNode?.InputMetadata?.aliases &&  Object.keys(state?.canvas?.selectedNode?.InputMetadata?.aliases).length
        && state?.selectedProject?.projectStatus !== ARCHIVED
      ) {
        const isVectorValidationRequired = isDimensionsAllowed(state.canvas.selectedNode.additional_configuration);
        const hasAnyError = updateBindingErrors(
          state.canvas.selectedNode.Input.Input_jsonb,
          isVectorValidationRequired,
          state.canvas.selectedNode,
          state.canvas.workSpace.Nodes,
          state.canvas.selectedNode.Input.initInputValues
        );
        state.canvas.selectedNode.Input.isInputsHasAnyValidationErrors =
          hasAnyError;
          state.arresterError = hasAnyError;
      }
    },
    setArresterError: (state, action) => {
      state.arresterError = action.payload;
    },
    setControlPanelDirty: (state, action) => {
      state.canvas.selectedNode.Input.IsInputDirty = action.payload;
    },
    setAggregatorPanelDirty: (state, action) => {
      state.canvas.selectedNode.Input.isAggregatorPanelDirty = action.payload;
    },
    setBannerPageDirty: (state, action) => {
      state.IsBannerSettingDirty = action.payload;
    },
    addGroup: (state, action) => {
      const { keyPath, key, value } = action.payload;
      state.canvas.selectedNode.Input.Input_jsonb = addKeyToPath(
        state.canvas.selectedNode.Input.Input_jsonb,
        keyPath,
        key, value
      );
      state.canvas.selectedNode.Input.initInputValues = generateLookUpJson(state.canvas.selectedNode.Input.Input_jsonb, state.canvas.selectedNode.Input.initInputValues);
      state.canvas.selectedNode.Input.IsInputDirty = true;
      state.canvas.selectedNode.panelNavigationData = getNavigationDetails(state.canvas.selectedNode.Input.Input_jsonb);
    },
    deleteGroup: (state, action) => {
      const { keyPath, deleteReOrder } = action.payload;
      state.canvas.selectedNode.Input.Input_jsonb = deleteKeyFromPath(
        state.canvas.selectedNode.Input.Input_jsonb,
        keyPath,
        deleteReOrder
      );
      state.canvas.selectedNode.Input.initInputValues = generateLookUpJson(state.canvas.selectedNode.Input.Input_jsonb, state.canvas.selectedNode.Input.initInputValues);
      state.canvas.selectedNode.Input.IsInputDirty = true;
      state.canvas.selectedNode.panelNavigationData = getNavigationDetails(state.canvas.selectedNode.Input.Input_jsonb);
    },
    addRule: (state, action) => {
      const { rulePath, newRule } = action.payload;
      const rules = getValueByPath(state.canvas.selectedNode.Input.Input_jsonb, rulePath);
      rules.push(newRule);
    },
    removeRule:(state,action)=>{
      const {rulePath,index}=action.payload;
      const rules = getValueByPath(state.canvas.selectedNode.Input.Input_jsonb,rulePath);
        rules.forEach((rule,ruleIndex)=>{
          if(rule?.target[0].includes(`${index}-`)){
            delete rules[ruleIndex];
          }
        })
    },
    updateControlPanelValues: (state, action) => {
      const { parameterKey, valueKey, value, eventType} =
        action.payload;
      const selectedNode = state.canvas.selectedNode;
      const inputValues = selectedNode.Input.initInputValues;
      const parameterPath = inputValues?.[parameterKey]?.path;
      const paramObject = getValueByPath(selectedNode.Input.Input_jsonb, parameterPath);
      let initParamObject = inputValues?.[parameterKey];
      const inputString = Array.isArray(initParamObject[valueKey]) ? convertBindingValueToString(initParamObject[valueKey]) : initParamObject[valueKey]
      if (!isSame(inputString, value)) {
        state.canvas.selectedNode.Input.IsInputDirty = true;
        initParamObject[valueKey] = value;
        state.OperatingPoint = getOperatingPoint(parameterKey);
      }


      if( action.payload?.isFileEstimationRequired) {
        const getFileNumbers = isCTLModulationParameter(parameterKey, inputValues, selectedNode);
        state.canvas.selectedNode.Input.numberOfFiles = getFileNumbers
      }
      if(selectedNode?.additional_configuration?.ControlPanelType === TSE_CONTROL_PANEL){
        const {model,initValues} = handleTSERules(selectedNode.Input.Input_jsonb, inputValues, parameterKey, valueKey,selectedNode?.Input?.default_Value);
        selectedNode.Input.Input_jsonb=model;
        selectedNode.Input.initInputValues=initValues;
      }
      if ((paramObject[valueKey]?.validation_rules && (eventType === EventType.Blur || eventType === EventType.onChange)) || (eventType === EventType.Submit)) {
        handleErrors(
          paramObject,
          valueKey,
          state.canvas.selectedNode,
          parameterKey, 
          initParamObject
        );
      }
      if (paramObject[valueKey]?.rules?.length) {
        loopingOverRules(paramObject[valueKey]?.rules, selectedNode.Input.Input_jsonb, selectedNode?.InputMetadata, inputValues)
      }
      const hasAnyError = updateErrorsWhileDeletion(
        selectedNode.Input.Input_jsonb,
      );
      selectedNode.Input.isInputsHasAnyValidationErrors =
        hasAnyError;
    },
    updateArresterTableData: (state, action) => {
      const { initArresterInputData, general_inputs, sipl_and_lipl_inputs, sipl_lipl_margins, air_clearance, inputMetaData, isDirty } =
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
        "sipl_lipl_margins",
        sipl_lipl_margins
      );
      state.canvas.selectedNode.Input.Input_jsonb = setModelPathValue(
        state.canvas.selectedNode.Input.Input_jsonb,
        "air_clearance",
        air_clearance
      );
      state.canvas.selectedNode.Input.initInputValues = JSON.parse(JSON.stringify(initArresterInputData));
      state.canvas.selectedNode.Input.Input_jsonb = setModelPathValue(
        state.canvas.selectedNode.Input.Input_jsonb,
        "inserted_values.Arrester_Table.isArresterTable",
        true
      );
      delete state.canvas.selectedNode.Input.Input_jsonb['inserted_values']['Arrester_Table']['errors']
      const hasAnyError = updateErrorsWhileDeletion(
        state.canvas.selectedNode.Input.Input_jsonb['inserted_values']['Arrester_Table']['errors']
      );
      state.canvas.selectedNode.Input.isInputsHasAnyValidationErrors =
        hasAnyError;
      state.canvas.selectedNode.Input.IsInputDirty = isDirty;
      state.canvas.selectedNode.InputMetadata.aliases = inputMetaData?.aliases
    },
    updatedBindingValueInControlPanel: (state, action) => {
      const {
        groupKey,
        parameterKey,
        valueKey,
        updateKey,
        metaDataKey,
        aliasesData,
      } = action.payload;
      const keyObject =
        state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][
          valueKey
        ];
      let initParamObject = state.canvas.selectedNode?.Input?.initInputValues[parameterKey];
      state.OperatingPoint = getOperatingPoint(parameterKey);
      initParamObject[updateKey] =  wrapAlias(metaDataKey);
      initParamObject["isBinding"] = true;
      initParamObject["isVectorGenerated"] = false;
      initParamObject["isFormulaGenerated"] = false;
      state.canvas.selectedNode.InputMetadata.aliases[metaDataKey] =
        aliasesData;
      state.canvas.selectedNode.Input.IsInputDirty = true;
      const paramObject =
        state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey];
        if (keyObject?.rules?.length) {
          loopingOverRules(keyObject?.rules, state.canvas.selectedNode.Input.Input_jsonb, state?.canvas?.selectedNode?.InputMetadata, state.canvas.selectedNode?.Input?.initInputValues)
        }
      handleErrors(
        paramObject,
        valueKey,
        state.canvas.selectedNode,
        parameterKey,
        initParamObject,
        state.canvas.workSpace.Nodes,
      );
      const hasAnyError = updateErrorsWhileDeletion(
        state.canvas.selectedNode.Input.Input_jsonb,
      );
      state.canvas.selectedNode.Input.isInputsHasAnyValidationErrors =
        hasAnyError;
    },
    removeBindingValueInControlPanel: (state, action) => {
      const { groupKey, parameterKey, valueKey, updateKey, valueToBeDeleted } =
        action.payload;
      const keyObject =
        state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey][
          valueKey
        ];
      state.OperatingPoint = getOperatingPoint(parameterKey);
      let initParamObject = state.canvas.selectedNode?.Input?.initInputValues[parameterKey]
      initParamObject[updateKey] = "";
      initParamObject["isBinding"] = false;
      initParamObject["isVectorGenerated"] = false;
      initParamObject["isFormulaGenerated"] = false;
      state.canvas.selectedNode.Input.IsInputDirty = true;
            delete state.canvas.selectedNode.InputMetadata.aliases[valueToBeDeleted];
      delete state.canvas.selectedNode.Input.Input_jsonb[groupKey][
        parameterKey
      ]["errors"];
      if (keyObject?.rules?.length) {
        loopingOverRules(keyObject?.rules, state.canvas.selectedNode.Input.Input_jsonb, state?.canvas?.selectedNode?.InputMetadata, state.canvas.selectedNode?.Input?.initInputValues)
      }
      const hasAnyError = updateErrorsWhileDeletion(
        state.canvas.selectedNode.Input.Input_jsonb,
      );
      state.canvas.selectedNode.Input.isInputsHasAnyValidationErrors =
        hasAnyError;
    },
    validateBindingValueInControlPanel: (state, action) => {
      const { groupKey, parameterKey, valueKey } = action.payload;
      const paramObject = state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey];
      const initParamObject = state.canvas.selectedNode?.Input?.initInputValues[parameterKey];
      handleErrors(
        paramObject,
        valueKey,
        state.canvas.selectedNode,
        parameterKey,
        initParamObject,
        state.canvas.workSpace.Nodes,
      );
    },
    processAutoBindings: (state, action) => {
      const { bindingsToBeProcessed, bindingsToBeRemoved } = action.payload;
      bindingsToBeRemoved.forEach((bindingData) => {
        const { groupKey, parameterKey, updateKey, valueToBeDeleted } = bindingData;
        let initParamObject = state.canvas.selectedNode?.Input?.initInputValues[parameterKey]
        initParamObject[updateKey] = "";
        initParamObject["isBinding"] = false;
        initParamObject["isVectorGenerated"] = false;
        initParamObject["isFormulaGenerated"] = false;
        state.canvas.selectedNode.Input.IsInputDirty = true;
        delete state.canvas.selectedNode.InputMetadata.aliases[valueToBeDeleted];
        delete state.canvas.selectedNode.Input.Input_jsonb[groupKey][parameterKey]["errors"];
      })
      bindingsToBeProcessed.forEach((bindingData) => {
        const {
          parameterKey,
          updateKey,
          value,
          metaDataKey,
          aliasesData,
        } = bindingData;

        let initParamObject = state.canvas.selectedNode?.Input?.initInputValues[parameterKey];
        initParamObject[updateKey] = value.value;
        initParamObject["isBinding"] = true;
        initParamObject["isVectorGenerated"] = false;
        initParamObject["isFormulaGenerated"] = false;
        state.canvas.selectedNode.InputMetadata.aliases[metaDataKey] =
          aliasesData;
        state.canvas.selectedNode.Input.IsInputDirty = true;
        if(state.OperatingPoint === null) {
          state.OperatingPoint = getOperatingPoint(parameterKey);
        }
      })
    },
    updateFormulaVariablesInControlPanel: (state, action) => {
      const { formulaExpressions, formulaVariables, aliasesData } =
        action.payload;
      const metaDataObject = state.canvas.selectedNode.InputMetadata;
      const inputObject = state.canvas.selectedNode.Input.Input_jsonb;
      const initValues = state.canvas.selectedNode?.Input?.initInputValues;
      metaDataObject.formulas.SIPL = {};
      metaDataObject.formulas.LIPL = {};
      metaDataObject.formulas.variables = formulaVariables;
      metaDataObject.aliases = aliasesData;
      if(formulaExpressions?.length !== 0 || formulaVariables?.length !== 0){
      state.canvas.selectedNode.Input.IsInputDirty = true;
      }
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
        const paramObject = inputObject?.inputs[key];
        if (
          FORMULA in metaDataObject.formulas[key] &&
          metaDataObject.formulas[key]?.formula !== null
        ) {
          initValues[key].value = metaDataObject.formulas[key].formula;
          initValues[key][MODEL_KEYS.isBinding] = false;
          initValues[key][MODEL_KEYS.isVectorGenerated] = false;
          initValues[key][MODEL_KEYS.isFormulaGenerated] = true;
          if (paramObject?.value?.rules?.length) {
            loopingOverRules(paramObject?.value?.rules, state.canvas.selectedNode.Input.Input_jsonb, state.canvas.selectedNode.InputMetadata, state.canvas.selectedNode?.Input?.initInputValues);
          }
          handleErrors(paramObject, VALUE, state.canvas.selectedNode, key, initValues[key]);
        } else {
          if (key !== VARIABLES && initValues[key][MODEL_KEYS.isFormulaGenerated]) {
            initValues[key][MODEL_KEYS.isFormulaGenerated] = false;
            initValues[key].value = EMPTY_VALUE;
            if (paramObject?.value?.rules?.length) {
              loopingOverRules(paramObject?.value?.rules, state.canvas.selectedNode.Input.Input_jsonb, state.canvas.selectedNode.InputMetadata, state.canvas.selectedNode?.Input?.initInputValues);
            }
            delete state.canvas.selectedNode.Input.Input_jsonb?.inputs?.[key][MODEL_KEYS.Errors];
          }
        }
      }
      const hasAnyError = updateErrorsWhileDeletion(
        state.canvas.selectedNode.Input.Input_jsonb,
      );
      state.canvas.selectedNode.Input.isInputsHasAnyValidationErrors =
        hasAnyError;
    },
    resetSelectedNode: (state, action) => {
      state.canvas.selectedNode = {
        ...state.canvas.selectedNode,
        latestVersionAvailable:"",
        Input: {
          IsInputDirty: false,
          Input_jsonb: {},
          default_Value: {},
          initInputValues: {},
          initOutputValue:{},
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
        additional_configuration: {},
        taskDetails: {},
        isVectorValidationRequired: false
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
      const { aliasError, triggerCalculate, setSearchParams } = action.payload;
      state.canvas.selectedNode.OutputToggle = false;
      const isVectorValidationRequired = isDimensionsAllowed(state.canvas.selectedNode.additional_configuration);
      let hasAnyError = updateAllParameterErrors(
        state.canvas.selectedNode.Input.Input_jsonb,
        isVectorValidationRequired,
        state.canvas.selectedNode,
        state.canvas.workSpace.Nodes,
        aliasError,
        state.canvas.selectedNode.Input.initInputValues
      );
      state.canvas.selectedNode.Input.isInputsHasAnyValidationErrors =
        hasAnyError;
      if (!hasAnyError) {
        state.shouldTriggerCalculation = triggerCalculate;
        if(triggerCalculate) {
          state.canvas.selectedNode.showOutputToggle = false
        }
      }
      if (hasAnyError && !!setSearchParams) {
        let nodeDetails = state.canvas.selectedNode.nodeDetails
        sessionStorage.setItem(CONTEXT_CLICKED_FLAG, true)
        setSearchParams({ expand: nodeDetails?.data?.label.toLowerCase(), id: nodeDetails?.data?.id})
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
        state.canvas.selectedNode.Input.initOutputValue =
          state.canvas.selectedNode.PreviousOutput;
      } else {
        state.canvas.selectedNode.Input.initOutputValue = state.canvas.selectedNode.OutputCopy;
      }
    },
    setNodeExecutionStatus: (state, action) => {
      state.canvas.selectedNode.nodeStatus = action.payload;
    },
    updateVectorDetailsInInput: (state, action) => {
      const { initValues, inputMetaData } = action.payload;
        state.canvas.selectedNode.Input.initInputValues = initValues;
        state.canvas.selectedNode.InputMetadata.aliases = inputMetaData?.aliases || {};
        state.canvas.selectedNode.InputMetadata.vectorGeneratorSource =
          inputMetaData.vectorGeneratorSource;
        state.canvas.selectedNode.Input.IsInputDirty = true;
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
    },
    callSaveDraft: (state, action) => {
      state.saveDraftStatus= !state.saveDraftStatus;
    },
    projectConfigClickHandle: (state, action) => {
      state.isProjectConfigClicked = action.payload;
    },
    getCurrentProjectStatus: (state, action) => {
      state.currentProjectStatus = action.payload
    },
    setStationData: (state, action) => {
      state.stationData = action.payload
    },
    setOpenOutdatedContextPopup: (state, action) => {              //managing canvas obsolete pop-up
      state.openOutdatedContextPopup = action.payload
    },
    getPublishedButtonStatus: (state, action) => {
      state.isEyeCanvasPublished = action.payload
    },
    setAssetList: (state, action) => {
      state.assetList = action.payload
    },
    setIsContextOutdated: (state, action) => {        //setting if canvas is obsolete
      state.isContextOutdated = action.payload;
    },
    getFileEstimationOnCtrlPanelLoad: (state) => {
      const paramKey = Object.keys(state?.canvas?.selectedNode?.Input?.Input_jsonb?.operating_points);
      const operatingPointsParamKey = [PARAMETER_KEY_MAX, PARAMETER_KEY_MIN, PARAMETER_KEY_STEP]
      const filteredKeysForFileEstimation = paramKey?.filter(key => operatingPointsParamKey.includes(key))
      const getFileNumbers = isCTLModulationParameter(filteredKeysForFileEstimation, state.canvas.selectedNode?.Input?.initInputValues, state.canvas.selectedNode);
      state.canvas.selectedNode.Input.numberOfFiles = getFileNumbers;
      state.OperatingPoint = null;
    },
    controlPanelOpen: (state) => {
      state.isPanelOpen = true;
    },
    controlPanelClose: (state) => {
      state.isPanelOpen = false;
    },
    setPossibleSources: (state, action) => {
      state.canvas.selectedNode.possibleSources = action.payload;
    },
    setOutdatePopup: (state,action) => {                      //managing canvas outdatd pop-up
      state.outdatedPopup = action.payload;
    },
    isWorkSpaceOutdated: (state,action) => {            //setting if canvas is outdated
      state.workspaceOutdated = true;
    },
    setIsTaskUpgradeInProgress: (state,action) => {               //setting if task upgrade is in progress
      state.isTaskUpgradeInProgress = action.payload;
    },
    updateNodeStatusObject: (state, action) => {
      const { id, status } = action.payload;
      state.nodeStatusObject[id] = status;
    },
    updateNodeMetaStatus: (state, action) => {
      const { id, invalid, isRecalculationNeeded } = action.payload;
      state.nodeMetaStatus[id] = {
        invalid,
        isRecalculationNeeded,
      };
    },
    resetNodeDeletedSourcesMap: (state) => {
      state.nodeDeletedSourcesMap = {};
    },
    updateNodeDeletedSourcesMap: (state, action) => {
      const { target_node_id: id, source_node_ids } = action.payload;
      state.nodeDeletedSourcesMap[id] = source_node_ids;
    },
    resetNodeStatusObject: (state) => {
      state.nodeStatusObject = {};
      state.nodeMetaStatus = {};
    },
    setBatchUpgradeProgress:(state,action) => {
      state.batchUpgradeProgress = action.payload;
    },
    setInFileValue: (state, action) => {
      state.canvas.selectedNode.Input.IsInputDirty = true;
      state.canvas.selectedNode.Input.initInputValues.in_files.value = action.payload;
    }
  },
});

export const {
  autoSaveDraft,
  resetAutoSaveDraft,
  addGroup,
  deleteGroup,
  hideVectorGenerator,
  showVectorGenerator,
  loadProjectDetails,
  setSelectedNodeDetails,
  updateTaskDetails,
  setControlPanelDirty,
  setAggregatorPanelDirty,
  setBannerPageDirty,
  updateControlPanelValues,
  updatedBindingValueInControlPanel,
  validateBindingValueInControlPanel,
  updateFormulaVariablesInControlPanel,
  resetSelectedNode,
  setWorkSpaceData,
  initiateCalculation,
  removeBindingValueInControlPanel,
  processAutoBindings,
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
  setnodeDeleted,
  setArresterError,
  addRule,
  removeRule,
  callSaveDraft,
  projectConfigClickHandle,
  getCurrentProjectStatus,
  setStationData,
  setOpenOutdatedContextPopup,
  getPublishedButtonStatus,
  setAssetList,
  setIsContextOutdated,
  getFileEstimationOnCtrlPanelLoad,
  controlPanelOpen,
  controlPanelClose,
  setPossibleSources,
  updateNodeStatusObject,
  resetNodeStatusObject,
  setIsTaskUpgradeInProgress,
  setOutdatePopup,
  isWorkSpaceOutdated,
  setBatchUpgradeProgress,
  setInFileValue,
  updateNodeMetaStatus,
  updateNodeDeletedSourcesMap,
  resetNodeDeletedSourcesMap
} = workspaceSlice.actions;

export default workspaceSlice.reducer;

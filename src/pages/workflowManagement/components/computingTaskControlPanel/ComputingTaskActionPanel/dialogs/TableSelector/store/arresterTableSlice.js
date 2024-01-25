import { createSlice } from "@reduxjs/toolkit";
import { ERRORS, MODEL_KEYS, STRING } from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
import { loopingOverRules } from "@pages/workflowManagement/components/workspaceCanvas/store/store.utils";

const initialState = {
  controlPanelData: null,
  currentStatus: "",
  generateArresterData: {},
  currentSharingParam: [],
  insertValueToggle: false,
  isDirtyArresterTable: false,
  selectedArresterTableRecord: null,
  toggleTableArresterWindow:false,
  initialGeneralData:{},
  tempModelData:{},
  isLoading: false,
  initialControlPanelInputData:{},
  tempInputMetaData: {},
  boundedValues: {},
  initArresterInputData: {}
};

export const arresterTableSlice = createSlice({
  name: "arresterTableStore",
  initialState,
  reducers: {
    setInitArresterInputData: (state, action) => {
      state.initArresterInputData = action.payload;
    },
    setInitialGeneralData: (state,action) => {
      state.initialGeneralData = action.payload;
    },
    updateArresterInputValue: (state, action) => {
      const { key, inputvalue, itemKey } = action.payload;
      state.initArresterInputData[key].value = state.controlPanelData.input.general_inputs[key][itemKey]?.value_type === 'float' && inputvalue !== "" ? parseFloat(inputvalue) : inputvalue;
      if (
        MODEL_KEYS.rules in
          state.controlPanelData.input.general_inputs[key][itemKey]
      ) {
        loopingOverRules(state.controlPanelData.input.general_inputs[key][itemKey]?.rules, state.controlPanelData.input, state.tempInputMetaData, state.initArresterInputData)
      }
    },
    setGenerateArresterData: (state, action) => {
      state.generateArresterData = action.payload;
    },
    setCurrentSharingParams: (state, action) => {
      state.currentSharingParam = action.payload;
    },
    setInsertValueButtonDisable: (state, action) => {
      state.insertValueToggle = action.payload;
      state.selectedArresterTableRecord = null;
      state.generateArresterData = {};
    },
    setArresterErrorMessage: (state, action) => {
      const { object, isError } = action.payload;
      const key = object?.groupKey;
      state.controlPanelData.input.general_inputs[key][ERRORS] = isError;
    },
    updateSiplandLiplParams: (state, action) => {
      const { key, inputvalue, itemKey } = action.payload;
      state.initArresterInputData[key].value = state.controlPanelData.input.sipl_and_lipl_inputs[key][itemKey]?.value_type === 'float'? parseFloat(inputvalue) : inputvalue;
      //TODO : Conditional Rendering
      if (
        MODEL_KEYS.rules in
          state.controlPanelData.input.sipl_and_lipl_inputs[key][itemKey]
      ) {
        loopingOverRules(state.controlPanelData.input.sipl_and_lipl_inputs[key][itemKey]?.rules, state.controlPanelData.input, state.tempInputMetaData, state.initArresterInputData)
      }
    },
    setCurrentParamErrors: (state, action) => {
      const { index, isError } = action.payload;
      state.currentSharingParam[index][ERRORS] = isError;
    },
    updateCurrentSharingParams: (state, action) => {
      const { key, itemKey, inputvalue } = action.payload;
      state.currentSharingParam.forEach((e) => {
        if (e.groupKey === key) {
          e[itemKey].value = inputvalue;
        }
      });
    },
    setIsDirtyArresterTable: (state, action) => {
      state.isDirtyArresterTable = action.payload;
    },
    updateControlPanelData: (state, action) => {
      const {input,output} = action.payload
      state.controlPanelData = {input,output};
      state.controlPanelData = setModelPathValue(state.controlPanelData, 'input.inserted_values.Arrester_Table.value.value', JSON.stringify(state.controlPanelData?.input?.inserted_values?.Arrester_Table?.value?.value))
      let tableSelectedRecord = state.controlPanelData?.input?.inserted_values?.Arrester_Table?.value?.value?.toString();
      state.selectedArresterTableRecord = tableSelectedRecord.length > 0 ? JSON.parse(tableSelectedRecord) : null ;
      state.generateArresterData = {};
      state.currentSharingParam = [];
      state.insertValueToggle = false;
      state.isDirtyArresterTable = false;
    },
    updateCurrentStatus:(state,action) => {
      state.currentStatus = action.payload;
    },
    updateSelectedArresterTableRecord: (state, action) => {
      state.selectedArresterTableRecord = action.payload;
      state.initArresterInputData.Arrester_Table.value = action.payload;
      state.isDirtyArresterTable = true;
    },
    addArresterTableRecord: (state) => {
      const selectedRecord = { ...state.selectedArresterTableRecord };
      if(state.currentStatus === taskExecutionStatus.Uninitialized || state.currentStatus === taskExecutionStatus.CopiedNotSaved || state.currentStatus === taskExecutionStatus.NotSaved){
        state.currentStatus =  taskExecutionStatus.New;
      }
      state.controlPanelData = setModelPathValue(state.controlPanelData, 'input.general_inputs', state.controlPanelData.input.general_inputs)
      state.controlPanelData = setModelPathValue(state.controlPanelData, 'input.inserted_values.Arrester_Table.value.value', JSON.stringify(selectedRecord))
      state.controlPanelData = setModelPathValue(state.controlPanelData, 'input.inserted_values.Arrester_Table.value.isEnabled', true)
      state.controlPanelData = setModelPathValue(state.controlPanelData, 'input.inserted_values.Arrester_Table.isArresterTable', true)
    },
    setToggleTableArresterWindow:(state,action) => {
      state.toggleTableArresterWindow = action.payload
    },
    setRemoveErrorMessage: (state, action) => {
      let key = action.payload.object.groupKey
      delete state.controlPanelData.input.general_inputs[key].errors;
    },
    resetGeneralData: (state,action) => {
      const {general_inputs,sipl_and_lipl_inputs,currentSharingParam, selectedArresterTableRecord, inputMetaData, initInputData} = state.initialGeneralData;
      const {input} = state.initialControlPanelInputData;
      state.controlPanelData.input.general_inputs = general_inputs;
      state.controlPanelData.input.sipl_and_lipl_inputs = sipl_and_lipl_inputs;
      state.currentSharingParam = currentSharingParam;
      state.selectedArresterTableRecord = selectedArresterTableRecord;
      let metaDataDetails = inputMetaData &&  Object.keys(inputMetaData).length ? inputMetaData : { aliases:{}}
      state.tempInputMetaData.aliases = metaDataDetails?.aliases;
      state.controlPanelData.input = input !== undefined ? input : state.controlPanelData?.input;
      state.initArresterInputData = initInputData
      state.initialControlPanelInputData = {};
    },
    setSelectedRecord: (state,action) => {
      let tableSelectedRecord = state.initArresterInputData?.Arrester_Table?.value;
      state.selectedArresterTableRecord = tableSelectedRecord ?typeof(tableSelectedRecord) === STRING ? JSON.parse(tableSelectedRecord) : tableSelectedRecord : null ;
    },
    setIsLoading: (state,action) => {
      state.isLoading = action.payload;
    },
    setTempModelData:(state, action) => {
      state.tempModelData = action.payload
    },
    setData: (state,action) => {
      let {input, inputMetadata} = action.payload;
      state.controlPanelData.input = JSON.parse(JSON.stringify(input));
      state.tempInputMetaData.aliases = inputMetadata;
    },
    setInitialControlPanelData: (state,action) => {
      state.initialControlPanelInputData = action.payload;
    },
    setTempInputMetaData:(state, action) => {
      let {aliases} = action.payload;
      let metaDataDetails = action.payload &&  Object.keys(aliases).length ? aliases : { aliases:{}}
      state.tempInputMetaData = metaDataDetails
    },
    setBindingValue: (state,action) => {
      let {paramKey , paramValue} = action.payload;
      state.controlPanelData = setModelPathValue(state.controlPanelData,`input.general_inputs.${paramKey}.value`,paramValue);
    },
    setBoundedValues: (state,action) => {
      state.boundedValues = action.payload;
    },
    updateTempDataBinding: (state,action) => {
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
        state.controlPanelData.input[groupKey][parameterKey][
          valueKey
        ];
      let initArresterData = state.initArresterInputData[parameterKey];
      initArresterData[updateKey] = value.value;
      initArresterData["isBinding"] = true;
      initArresterData["isVectorGenerated"] = false;
      initArresterData["isFormulaGenerated"] = false;
      state.tempInputMetaData.aliases[metaDataKey] =
        aliasesData;
      state.isDirtyArresterTable = true;
    },
    removeBindingValueInTempData: (state, action) => {
      const { groupKey, parameterKey, updateKey, valueToBeDeleted } =
        action.payload;
      const keyObject = state.initArresterInputData[parameterKey];
      keyObject[updateKey] = "";
      keyObject["isBinding"] = false;
      keyObject["isVectorGenerated"] = false;
      keyObject["isFormulaGenerated"] = false;
      state.isDirtyArresterTable = true;
      delete state.tempInputMetaData.aliases[valueToBeDeleted];
      delete state.controlPanelData.input[groupKey][parameterKey][ERRORS];
    }
  },
});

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
  setTempInputMetaData,
  setTempModelData,
  updateArresterInputValue,
  setGenerateArresterData,
  setCurrentSharingParams,
  setInsertValueButtonDisable,
  setArresterErrorMessage,
  updateSiplandLiplParams,
  setCurrentParamErrors,
  updateCurrentSharingParams,
  setIsDirtyArresterTable,
  updateControlPanelData,
  updateSelectedArresterTableRecord,
  addArresterTableRecord,
  setShowValidationError,
  updateCurrentStatus,
  setToggleTableArresterWindow,
  setRemoveErrorMessage,
  setInitialGeneralData,
  resetGeneralData,
  resetSelectedRecord,
  setSelectedRecord,
  setIsLoading,
  setData,
  setInitialControlPanelData,
  setBindingValue,
  setBoundedValues,
  updateTempDataBinding,
  removeBindingValueInTempData,
  setInitArresterInputData
} = arresterTableSlice.actions;

export default arresterTableSlice.reducer;

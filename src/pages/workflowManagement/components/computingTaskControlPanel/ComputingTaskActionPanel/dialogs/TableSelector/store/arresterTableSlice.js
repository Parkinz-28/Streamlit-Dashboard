import { createSlice } from "@reduxjs/toolkit";
import { taskExecutionStatus } from "core/enums";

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
};

export const arresterTableSlice = createSlice({
  name: "arresterTableStore",
  initialState,
  reducers: {
    setInitialGeneralData: (state,action) => {
      state.initialGeneralData = action.payload;
    },
    updateArresterInputValue: (state, action) => {
      const { key, inputvalue, itemKey } = action.payload;
      state.controlPanelData.input.general_inputs[key][itemKey].value = inputvalue;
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
      state.controlPanelData.input.general_inputs[key]["isErrorMessages"] = isError;
    },
    updateSiplandLiplParams: (state, action) => {
      const { key, inputvalue, itemKey } = action.payload;
      state.controlPanelData.input.sipl_and_lipl_inputs[key][itemKey].value = inputvalue;
    },
    setCurrentParamErrors: (state, action) => {
      const { index, isError } = action.payload;
      state.currentSharingParam[index]["isErrorMessages"] = isError;
    },
    updateCurrentSharingParams: (state, action) => {
      const { key, itemKey, inputvalue } = action.payload;
      state.currentSharingParam.map((e) => {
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
      let tableSelectedRecord = state.controlPanelData?.input?.inserted_values?.Arrester_Table?.value?.value.toString();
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
      delete state.controlPanelData.input.general_inputs[key].isErrorMessages;
    },
    resetGeneralData: (state,action) => {
      const {general_inputs,sipl_and_lipl_inputs,currentSharingParam, selectedArresterTableRecord} = state.initialGeneralData;
      const {input} = state.initialControlPanelInputData;
      state.controlPanelData.input.general_inputs = general_inputs;
      state.controlPanelData.input.sipl_and_lipl_inputs = sipl_and_lipl_inputs;
      state.currentSharingParam = currentSharingParam;
      state.selectedArresterTableRecord = selectedArresterTableRecord;
      state.controlPanelData.input = input !== undefined ? input : state.controlPanelData?.input;
      state.initialControlPanelInputData = {};
    },
    setSelectedRecord: (state,action) => {
      let tableSelectedRecord = state.controlPanelData?.input?.inserted_values?.Arrester_Table?.value?.value.toString();
      state.selectedArresterTableRecord = tableSelectedRecord.length > 0 ? JSON.parse(tableSelectedRecord) : null ;
    },
    setIsLoading: (state,action) => {
      state.isLoading = action.payload;
    },
    setTempModelData:(state, action) => {
      state.tempModelData = action.payload
    },
    setData: (state,action) => {
      let {input} = action.payload;
      state.controlPanelData.input = JSON.parse(JSON.stringify(input));
    },
    setInitialControlPanelData: (state,action) => {
      state.initialControlPanelInputData = action.payload;
    },
    setTempInputMetaData:(state, action) => {
      state.tempInputMetaData = action.payload
    },
    setBindingValue: (state,action) => {
      let {paramKey , paramValue} = action.payload;
      state.controlPanelData = setModelPathValue(state.controlPanelData,`input.general_inputs.${paramKey}.value`,paramValue);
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
  setBindingValue
} = arresterTableSlice.actions;

export default arresterTableSlice.reducer;

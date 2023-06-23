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
  showValidationError: false,
  toggleTableArresterWindow:false,
  initialGeneralData:{}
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
      const {arresterTable, resetSelectedRecord} = action.payload;
      state.showValidationError = false;
      state.generateArresterData = arresterTable;
      if(resetSelectedRecord){
        state.selectedArresterTableRecord = null;
      }
    },
    setCurrentSharingParams: (state, action) => {
      state.currentSharingParam = action.payload;
    },
    setInsertValueButtonDisable: (state, action) => {
      state.insertValueToggle = action.payload;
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
    resetCurrentSharingParams: (state, action) => {
      state.controlPanelData.input.sipl_and_lipl_inputs.columnsSIPL.value.value = "";
      state.controlPanelData.input.sipl_and_lipl_inputs.CordCurrentSIPL.value.value = "";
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
      state.showValidationError = false;
    },
    updateCurrentStatus:(state,action) => {
      state.currentStatus = action.payload;
    },
    updateSelectedArresterTableRecord: (state, action) => {
      state.showValidationError = false;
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
    setShowValidationError: (state, action) => {
      state.showValidationError = action.payload;
    },
    setToggleTableArresterWindow:(state,action) => {
      state.toggleTableArresterWindow = action.payload
    },
    setRemoveErrorMessage: (state, action) => {
      let key = action.payload.object.groupKey
      delete state.controlPanelData.input.general_inputs[key].isErrorMessages;
    },
    resetGeneralData: (state,action) => {
      state.controlPanelData.input.general_inputs = state.initialGeneralData;
    },
    setSelectedRecord: (state,action) => {
      let tableSelectedRecord = state.controlPanelData?.input?.inserted_values?.Arrester_Table?.value?.value.toString();
      state.selectedArresterTableRecord = tableSelectedRecord.length > 0 ? JSON.parse(tableSelectedRecord) : null ;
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
  updateArresterInputValue,
  setGenerateArresterData,
  setCurrentSharingParams,
  setInsertValueButtonDisable,
  setArresterErrorMessage,
  updateSiplandLiplParams,
  setCurrentParamErrors,
  updateCurrentSharingParams,
  resetCurrentSharingParams,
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
  setSelectedRecord
} = arresterTableSlice.actions;

export default arresterTableSlice.reducer;

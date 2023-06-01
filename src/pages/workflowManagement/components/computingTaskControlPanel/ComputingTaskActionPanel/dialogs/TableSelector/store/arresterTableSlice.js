import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  controlPanelData: null,
  currentStatus: "Uninitialized",
  generateArresterData: {},
  currentSharingParam: [],
  insertValueToggle: false,
  isDirtyArresterTable: false,
  selectedArresterTableRecord: null,
  showValidationError: false,
};

export const arresterTableSlice = createSlice({
  name: "arresterTableStore",
  initialState,
  reducers: {
    updateArresterInputValue: (state, action) => {
      const { key, inputvalue, itemKey } = action.payload;
      state.controlPanelData.input.general_inputs[key][itemKey].value = inputvalue;
    },
    setGenerateArresterData: (state, action) => {
      state.showValidationError = false;
      state.selectedArresterTableRecord = null;
      state.generateArresterData = action.payload;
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
      state.controlPanelData = action.payload;
      state.currentStatus = "Uninitialized";
      state.generateArresterData = {};
      state.currentSharingParam = [];
      state.insertValueToggle = false;
      state.isDirtyArresterTable = false;
      state.selectedArresterTableRecord = null;
      state.showValidationError = false;
    },
    updateSelectedArresterTableRecord: (state, action) => {
      state.showValidationError = false;
      state.selectedArresterTableRecord = action.payload;
    },
    addArresterTableRecord: (state) => {
      const recordWithoutIndex = { ...state.selectedArresterTableRecord };
      delete recordWithoutIndex.index;
      state.currentStatus = "New"; //taskExecutionStatus.New
      state.controlPanelData.input = {
        ...state.controlPanelData.input,
        general_inputs: state.controlPanelData.input.general_inputs,
        inserted_values: {
          ...state.controlPanelData.input.inserted_values,
          Arrester_Table: {
            ...state.controlPanelData.input.inserted_values.Arrester_Table,
            value: {
              ...state.controlPanelData.input.inserted_values.Arrester_Table
                .value,
              value: JSON.stringify(recordWithoutIndex),
              isEnabled: true,
            },
            isArresterTable: true,
          },
        },
      };
    },
    setShowValidationError: (state, action) => {
      state.showValidationError = action.payload;
    },
  },
});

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
} = arresterTableSlice.actions;

export default arresterTableSlice.reducer;

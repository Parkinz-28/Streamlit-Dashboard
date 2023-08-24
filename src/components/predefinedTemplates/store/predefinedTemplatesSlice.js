
import { createSlice } from "@reduxjs/toolkit";
import { OPTIONCODES } from "core/enums";

const initialState = {
  showTemplatePopup: false,
  selectedStudies: null,
  predefinedTemplates: [],
  selectedTemplateId: null,
  selectedStudyId: null,
  optionCode: null,
  canCancel: false
};

export const predefinedTemplatesSlice = createSlice({
  name: "predefinedTemplatesStore",
  initialState,
  reducers: {
    loadSelectedStudies: (state, action) => {
      state.selectedStudies = action.payload;
    },
    updateSelectedStudyId: (state, action) => {
      state.selectedStudyId = action.payload;
    },
    displayTemplates: (state, action) => {
      state.showTemplatePopup = true;
      state.canCancel = action.payload;
    },
    loadPredefinedTemplates: (state, action) => {
      state.predefinedTemplates = action.payload
    },
    createTemplateWorkspace: (state, action) => {
      state.optionCode = OPTIONCODES.template;
      state.selectedTemplateId = action.payload
      state.showTemplatePopup = false;
    },
    createBlankWorkspace: (state, action) => {
      state.optionCode = OPTIONCODES.empty;
      state.selectedTemplateId = null;
      state.showTemplatePopup = false;
    },
    createBasedWorkspace: (state, action) => {
      state.optionCode = OPTIONCODES.based;
    },
    resetTemplates: (state) => {
      return { ...initialState, selectedStudyId: state.selectedStudyId };
    }
  },
});

export const {
  loadSelectedStudies,
  updateSelectedStudyId,
  displayTemplates,
  loadPredefinedTemplates,
  createTemplateWorkspace,
  createBlankWorkspace,
  createBasedWorkspace,
  resetTemplates
} = predefinedTemplatesSlice.actions;

export default predefinedTemplatesSlice.reducer;

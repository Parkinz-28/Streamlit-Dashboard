
import { createSlice } from "@reduxjs/toolkit";
import { OPTIONCODES } from "@core/enums";

const initialState = {
  showTemplatePopup: false,
  selectedStudies: null,
  predefinedTemplates: [],
  selectedTemplateId: null,
  selectedStudyId: null,
  optionCode: null,
  canCancel: false,
  sourceStudyId: null,
  newVersionNotes : null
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
      state.showTemplatePopup = action.payload;
    },
    loadPredefinedTemplates: (state, action) => {
      state.predefinedTemplates = action.payload
    },
    createTemplateWorkspace: (state, action) => {
      state.optionCode = OPTIONCODES.template;
      state.selectedTemplateId = action.payload
    },
    createBlankWorkspace: (state, action) => {
      state.optionCode = OPTIONCODES.empty;
      state.selectedTemplateId = null;
    },
    createBasedWorkspace: (state, action) => {
      state.sourceStudyId = (action?.payload)? action?.payload: null;
      state.optionCode = OPTIONCODES.based;
    },
    resetTemplates: (state) => {
      return { ...initialState, selectedStudyId: state.selectedStudyId };
    },
    cancelTemplate: (state, action) => {
      state.canCancel = action.payload;
    },
    setVersionNote: (state, action) => {
      state.newVersionNotes = action.payload;
    },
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
  resetTemplates,
  cancelTemplate,
  setVersionNote
} = predefinedTemplatesSlice.actions;

export default predefinedTemplatesSlice.reducer;

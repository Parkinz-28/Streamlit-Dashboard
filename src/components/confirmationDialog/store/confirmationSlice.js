
import { createSlice } from "@reduxjs/toolkit";
import { OK, DISCARD_CHANGES, ON_CANCEL_CONFIMATION_MESSAGE } from "@core/constants";
import { confirmationVariant } from "@core/enums";

const defaultTitleId = DISCARD_CHANGES;
const defaultMessage = ON_CANCEL_CONFIMATION_MESSAGE;
const submitButtonDefaultText = OK;
const initialState = {
    openConfirmation: false,
    titleId: defaultTitleId,
    message: defaultMessage,
    variant: confirmationVariant.Default,
    onSubmitCallBackFn: null,
    onCloseCallBackFn: null,
    submitButtonText: submitButtonDefaultText,
    onSaveCallBackFn: null
};

export const confirmationSlice = createSlice({
    name: "confirmationStore",
    initialState,
    reducers: {
        displayConfirmation: (state, action) => {
            const { message, titleId, onSubmitCallBackFn, variant, submitButtonText, onCloseCallBackFn, onSaveCallBackFn } = action.payload;
            state.openConfirmation = true;
            state.titleId = titleId || defaultTitleId;
            state.message = message || defaultMessage;
            state.variant = variant || confirmationVariant.Default;
            state.onSubmitCallBackFn = onSubmitCallBackFn;
            state.onCloseCallBackFn = onCloseCallBackFn;
            state.submitButtonText = submitButtonText || submitButtonDefaultText;
            state.onSaveCallBackFn = onSaveCallBackFn;
        },
        closeConfirmation: (state) => {
            state.openConfirmation = false;
            state.onSubmitCallBackFn = null;
            state.onCloseCallBackFn = null;
            state.onSaveCallBackFn = null;
        },
    },
});

export const {
    displayConfirmation,
    closeConfirmation
} = confirmationSlice.actions;

export default confirmationSlice.reducer;

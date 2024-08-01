
import { createSlice } from "@reduxjs/toolkit";
import { OK, CONFIRMATION, ON_CANCEL_CONFIMATION_MESSAGE } from "@core/constants";
import { confirmationVariant } from "@core/enums";

const defaultTitleId = CONFIRMATION;
const defaultMessage = ON_CANCEL_CONFIMATION_MESSAGE;
const submitButtonText = OK;
const initialState = {
    openConfirmation: false,
    titleId: defaultTitleId,
    message: defaultMessage,
    variant: confirmationVariant.Default,
    onSubmitCallBackFn: null,
    buttonText: submitButtonText,
};

export const confirmationSlice = createSlice({
    name: "confirmationStore",
    initialState,
    reducers: {
        displayConfirmation: (state, action) => {
            const { message, titleId, onSubmitCallBackFn, variant, buttonText } = action.payload;
            state.openConfirmation = true;
            state.titleId = titleId || defaultTitleId;
            state.message = message || defaultMessage;
            state.variant = variant || confirmationVariant.Default;
            state.onSubmitCallBackFn = onSubmitCallBackFn;
            state.buttonText = buttonText || submitButtonText;
        },
        closeConfirmation: (state) => {
            state.openConfirmation = false;
            state.onSubmitCallBackFn = null;
        },
    },
});

export const {
    displayConfirmation,
    closeConfirmation 
} = confirmationSlice.actions;

export default confirmationSlice.reducer;

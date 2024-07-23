
import { createSlice } from "@reduxjs/toolkit";
import { CONFIRMATION, ON_CANCEL_CONFIMATION_MESSAGE } from "@core/constants";
import { confirmationVariant } from "@core/enums";

const defaultTitleId = CONFIRMATION;
const defaultMessage = ON_CANCEL_CONFIMATION_MESSAGE;

const initialState = {
    openConfirmation: false,
    titleId: defaultTitleId,
    message: defaultMessage,
    variant: confirmationVariant.Default,
    onSubmitCallBackFn: null,
};

export const confirmationSlice = createSlice({
    name: "confirmationStore",
    initialState,
    reducers: {
        displayConfirmation: (state, action) => {
            const { message, titleId, onSubmitCallBackFn, variant } = action.payload;
            state.openConfirmation = true;
            state.titleId = titleId || defaultTitleId;
            state.message = message || defaultMessage;
            state.variant = variant || confirmationVariant.Default;
            state.onSubmitCallBackFn = onSubmitCallBackFn;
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

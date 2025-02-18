import { useDispatch } from "react-redux";
import { closeConfirmation, displayConfirmation } from "@components/confirmationDialog/store/confirmationSlice";
import { confirmationVariant } from "@core/enums";

const useConfirmationService = () => {
    const dispatch = useDispatch();

    const displayDefaultConfirmation = (payload) => {
        dispatch(displayConfirmation({ ...payload, message: payload.message, onSubmitCallBackFn: payload.onSubmitCallBackFn, onCloseCallBackFn: payload.onCloseCallBackFn }));
    }

    const displayOKDefaultConfirmation = (payload) => {
        dispatch(displayConfirmation({ ...payload, variant: confirmationVariant.OKDefault }));
    }

    const displayCustomConfirmation = (payload) => {
        dispatch(displayConfirmation({ ...payload, variant: confirmationVariant.Custom }));
    }

    const displayAlertConfirmation = (payload) => {
        dispatch(displayConfirmation({ ...payload, variant: confirmationVariant.Alert }));
    }

    const displayResetConfirmation = (payload) => {
        dispatch(displayConfirmation({ ...payload, variant: confirmationVariant.Reset }));
    }

    const displayCannotSaveConfirmation = (payload) => {
        dispatch(displayConfirmation({ ...payload, variant: confirmationVariant.CannotSave }));
    }

    const displaySaveConfirmation = (payload) => {
        dispatch(displayConfirmation({ ...payload, onSaveCallBackFn: payload.onSaveCallBackFn,  variant: confirmationVariant.CanSave }));
    }

    const closeConfirmationPopUp = () => {
        dispatch(closeConfirmation());
    }

    return { displayDefaultConfirmation, displayOKDefaultConfirmation, displayCustomConfirmation, displayAlertConfirmation, closeConfirmationPopUp, displayResetConfirmation, displayCannotSaveConfirmation, displaySaveConfirmation }
}

export default useConfirmationService;
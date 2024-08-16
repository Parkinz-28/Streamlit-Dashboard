import { useDispatch } from "react-redux";
import { closeConfirmation, displayConfirmation } from "@components/confirmationDialog/store/confirmationSlice";
import { confirmationVariant } from "@core/enums";

const useConfirmationService = () => {
    const dispatch = useDispatch();

    const displayDefaultConfirmation = (payload) => {
        dispatch(displayConfirmation({ message: payload.message, onSubmitCallBackFn: payload.onSubmitCallBackFn, onCloseCallBackFn: payload.onCloseCallBackFn }));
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

    const closeConfirmationPopUp = () => {
        dispatch(closeConfirmation());
    }

    return { displayDefaultConfirmation, displayOKDefaultConfirmation, displayCustomConfirmation, displayAlertConfirmation, closeConfirmationPopUp }
}

export default useConfirmationService;
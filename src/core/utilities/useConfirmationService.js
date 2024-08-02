import { useDispatch } from "react-redux";
import { displayConfirmation } from "@components/confirmationDialog/store/confirmationSlice";
import { confirmationVariant } from "@core/enums";

const useConfirmationService = () => {
    const dispatch = useDispatch();

    const displayDefaultConfirmation = (payload) => {
        dispatch(displayConfirmation({ message: payload.message, onSubmitCallBackFn: payload.onSubmitCallBackFn }));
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
    return { displayDefaultConfirmation, displayOKDefaultConfirmation, displayCustomConfirmation, displayAlertConfirmation }
}

export default useConfirmationService;
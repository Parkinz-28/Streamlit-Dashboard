import { useSelector, useDispatch } from "react-redux";
import { closeConfirmation } from './store/confirmationSlice';

const useConfirmation = () => {
  const dispatch = useDispatch();
  const { openConfirmation, titleId, message, onSubmitCallBackFn, variant, submitButtonText, onCloseCallBackFn } = useSelector(
    (state) => {
      return {
        openConfirmation: state.confirmationStore.openConfirmation,
        titleId: state.confirmationStore.titleId,
        message: state.confirmationStore.message,
        onSubmitCallBackFn: state.confirmationStore.onSubmitCallBackFn,
        onCloseCallBackFn: state.confirmationStore.onCloseCallBackFn,
        variant: state.confirmationStore.variant,
        submitButtonText: state.confirmationStore.submitButtonText,
      }
    }
  );

  const handleClose = () => {
    if (typeof onCloseCallBackFn === 'function') {
      onCloseCallBackFn();
    }
    dispatch(closeConfirmation());
  };

  const handleClickOK = () => {
    if (typeof onSubmitCallBackFn === 'function') {
      onSubmitCallBackFn();
    }
    dispatch(closeConfirmation());
  };

  return {
    openConfirmation,
    titleId,
    message,
    variant,
    handleClose,
    handleClickOK,
    submitButtonText
  };
}

export default useConfirmation;
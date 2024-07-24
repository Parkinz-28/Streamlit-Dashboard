import { useSelector, useDispatch } from "react-redux";
import { closeConfirmation } from './store/confirmationSlice';

const useConfirmation = () => {
  const dispatch = useDispatch();
  const { openConfirmation, titleId, message, onSubmitCallBackFn, variant } = useSelector(
    (state) => {
      return {
        openConfirmation: state.confirmationStore.openConfirmation,
        titleId: state.confirmationStore.titleId,
        message: state.confirmationStore.message,
        onSubmitCallBackFn: state.confirmationStore.onSubmitCallBackFn,
        variant: state.confirmationStore.variant
      }
    }
  );

  const handleClose = () => {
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
    handleClickOK
  };
}

export default useConfirmation;
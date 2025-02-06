import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { closeConfirmation } from './store/confirmationSlice';

const useConfirmation = () => {
  const dispatch = useDispatch();
  const [buttonLoader, setButtonLoader] = useState(false);
  const { openConfirmation, titleId, message, onSubmitCallBackFn, variant, submitButtonText, onCloseCallBackFn, onSaveCallBackFn } = useSelector(
    (state) => {
      return {
        openConfirmation: state.confirmationStore.openConfirmation,
        titleId: state.confirmationStore.titleId,
        message: state.confirmationStore.message,
        onSubmitCallBackFn: state.confirmationStore.onSubmitCallBackFn,
        onCloseCallBackFn: state.confirmationStore.onCloseCallBackFn,
        variant: state.confirmationStore.variant,
        submitButtonText: state.confirmationStore.submitButtonText,
        onSaveCallBackFn: state.confirmationStore.onSaveCallBackFn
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

  const handleClickSave = () => {
    setButtonLoader(true);
    if (typeof onSaveCallBackFn === 'function') {
      onSaveCallBackFn()
        .then(()=>{
          dispatch(closeConfirmation());
        })
        .catch(()=>{
          setButtonLoader(false);
        })
    }    
  }
    


  return {
    openConfirmation,
    titleId,
    message,
    variant,
    handleClose,
    handleClickOK,
    submitButtonText,
    handleClickSave,
    buttonLoader
  };
}

export default useConfirmation;
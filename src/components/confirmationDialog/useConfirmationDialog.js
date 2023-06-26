const useConfirmationDialog = (props) => {
  const handleClose = () => {
    props.setConfirmationMsg(false);
    props.confirmationDialogClose && props.confirmationDialogClose();
  };

  const handleClickOK = () => {
    props.onConfirmation(false);
    props.setConfirmationMsg(false);
  };

  return {
    handleClose, handleClickOK
  };
}

export default useConfirmationDialog;
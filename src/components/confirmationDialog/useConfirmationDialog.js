const useConfirmationDialog = (props) => {
  const handleClose = () => {
    props.setConfirmationMsg(false);
    props.confirmationDialogClose && props.confirmationDialogClose();
  };

  const handleClickOK = () => {
    props.onConfirmation(false);

    handleClose();
  };

  return {
    handleClose, handleClickOK
  };
}

export default useConfirmationDialog;
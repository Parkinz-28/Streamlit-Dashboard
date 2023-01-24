const useConfirmationDialog = (props) => {
  const handleClose = () => {
    props.setConfirmationMsg(false);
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
const useConfirmationDialog = (props) => {
  const handleClose = () => {
    props.setConfirmationMsg(false);
  };

  const handleClickOK = () => {
    props.handleCreateStudyDialog(false);
    handleClose();
  };

  return {
    handleClose, handleClickOK
  };
}

export default useConfirmationDialog;
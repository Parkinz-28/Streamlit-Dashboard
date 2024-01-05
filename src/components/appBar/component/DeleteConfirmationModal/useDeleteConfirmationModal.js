const useDeleteConfirmationModal = (props) => {

    const handleClose = () => {
        props.setOpenDeleteConfirmationModal(false);
    }

    const deleteRoomHandler = () => {
        props.onDelete();
    }

    return {
        handleClose,
        deleteRoomHandler
    }
}

export default useDeleteConfirmationModal;
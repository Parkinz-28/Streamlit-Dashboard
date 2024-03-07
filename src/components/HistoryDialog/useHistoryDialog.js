const useHistoryDialogView = (props) => {


    const closeHistoryViewDialog = () => {
        props.closeHistoryDialog();
    }

    return {
        closeHistoryViewDialog
    };
}

export default useHistoryDialogView;
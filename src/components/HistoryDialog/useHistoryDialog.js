

const useHistoryDialog = (props) => {
    const closeHistoryViewDialog = () => {
        props?.closeHistoryDialog();
    }

    return {
        closeHistoryViewDialog
    };
}

export default useHistoryDialog;
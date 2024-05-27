import { v4 as uuidv4 } from 'uuid';

const useHistoryDialog = (props) => {

    const closeHistoryViewDialog = () => {
        props?.closeHistoryDialog();
    }
    const uid = uuidv4();

    return {
        closeHistoryViewDialog,
        uid
    };
}

export default useHistoryDialog;
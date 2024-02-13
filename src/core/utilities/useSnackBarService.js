import { useDispatch } from "react-redux";

import { displaySnackBar } from "@components/snackBar/store/snackBarSlice";
import { ERROR, SUCCESS } from "@core/constants";

const useSnackBarService = () => {
    const dispatch = useDispatch();

    const displaySuccessSnackBar = (message) => {
        dispatch(displaySnackBar({
            message: message,
            variant: SUCCESS
        }));
    }

    const displayErrorSnackBar = (message) => {
        dispatch(displaySnackBar({
            message: message,
            variant: ERROR
        }));
    }
    return { displaySuccessSnackBar, displayErrorSnackBar }
}

export default useSnackBarService;
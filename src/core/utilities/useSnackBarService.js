import { useDispatch } from "react-redux";

import { displaySnackBar } from "@components/snackBar/store/snackBarSlice";
import { ERROR, SUCCESS, DEFAULT } from "@core/constants";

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

    const displayInfoSnackBar = (message) => {
        dispatch(displaySnackBar({
            message: message,
            variant: DEFAULT
        }));
    }
    return { displaySuccessSnackBar, displayErrorSnackBar, displayInfoSnackBar }
}

export default useSnackBarService;
import { useState } from "react";
import { CLICK_AWAY } from "../../core/constants";

const useErrorNotifier = () => {
    const [openSnack, setOpenSnack] = useState(true);

    const handleSnackClose = (reason) => {
        if (reason === CLICK_AWAY) return;
        setOpenSnack(false);
    }

    return {
        openSnack,
        handleSnackClose
    };
}
export default useErrorNotifier;
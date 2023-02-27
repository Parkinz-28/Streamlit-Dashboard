import { useState } from "react";
import { createParameters } from "../../../../../../core/utilities/dataModelUtilities";

const useDownloadAsset = (props) => {
    const [isAssetDialogOpened, setIsAssetDialogOpened] = useState(false);

    const onDownloadCloseClick = () => {
        props.closeDialog();
    }
   
    return {
        onDownloadCloseClick, isAssetDialogOpened, setIsAssetDialogOpened
    };
}

export default useDownloadAsset;
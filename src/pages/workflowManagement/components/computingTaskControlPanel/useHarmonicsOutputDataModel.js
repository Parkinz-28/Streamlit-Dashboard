import { useState } from "react";

const useHarmonicsOutputDataModel = (props) => {
    const [isAssetDialogOpened, setIsAssetDialogOpened] = useState(false);
    const onDownloadClick = () => {
        setIsAssetDialogOpened(true);
    }

    const closeAsset = () => {
        setIsAssetDialogOpened(false);
    }

    return {
        closeAsset,
        onDownloadClick,
        isAssetDialogOpened
    };
};

export default useHarmonicsOutputDataModel;
import { useState, useEffect } from "react";
import postAssetListRequest from "../../../../../../../core/services/executionService/assetListRequest";
import postDownloadAssetRequest from "../../../../../../../core/services/executionService/downloadAssetRequest";
import { sasApiRequest } from "../../../../../../../core/services/authService/authConfig";
import { getToken } from "../../../../../../../core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import FileDownload from 'react-file-download';


const useDownloadAssetDialog = (props) => {
    const [isAssetDialogOpened, setIsAssetDialogOpened] = useState(false);
    const [assetList, setAssetList] = useState([]);
    const [asset, setAsset] = useState(null);
    const [selectedAssets, setSelectedAssets] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const { instance } = useMsal();

    const payload = {
        workspaceId: props.workspaceId,
        taskInstanceId: props.taskInstanceId,
        fileNames: selectedAssets,
        nodeName: props.taskName
    };
    useEffect(() => {
        getToken(instance, sasApiRequest).then((data) => {
            const token = data?.accessToken;
            postAssetListRequest(token, payload)
                .then((res) => {
                    setAssetList(res?.data?.blobFiles);
                })
        });
    }, [props.workspaceId, props.taskInstanceId, props.fileNames, instance]);

    const fileExport = (e, asset) => {
        if (e.target.checked) {
            setSelectedAssets([...selectedAssets, asset]);
        }
        else {
            setSelectedAssets(selectedAssets.filter((a) => a !== asset));
        }
    }

    const onDownloadClick = () => {
        getToken(instance, sasApiRequest).then((data) => {
            const token = data?.accessToken;
            setIsDownloading(true);
            postDownloadAssetRequest(token, payload)
                .then((res) => {
                    setIsDownloading(false);
                    const fileName = payload?.fileNames;
                    if (res) {
                        if (fileName.length === 1) {
                            FileDownload(res.data, fileName);
                            setIsDownloading(false);
                            setIsLoading(false);
                        }
                        else {
                            FileDownload(res.data, props.taskName + ".zip");
                            setIsDownloading(false);
                            setIsLoading(false);
                        }
                    }
                })
        });
    };

    const onDownloadCloseClick = () => {
        props.closeDialog();
    }


    return {
        onDownloadCloseClick, isAssetDialogOpened, setIsAssetDialogOpened, onDownloadClick, assetList, setAssetList, asset, setAsset, selectedAssets, setSelectedAssets, fileExport, isLoading, setIsLoading
    };
}

export default useDownloadAssetDialog;
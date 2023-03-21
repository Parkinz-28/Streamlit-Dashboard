import { useState, useEffect } from "react";
import postAssetListRequest from "../../../../../../../core/services/executionService/assetListRequest";
import postDownloadAssetRequest from "../../../../../../../core/services/executionService/downloadAssetRequest";
import { sasApiRequest } from "../../../../../../../core/services/authService/authConfig";
import { getToken } from "../../../../../../../core/services/authService/authService";
import { ERROR, CLICK_AWAY  } from "../../../../../../../core/constants";
import { useMsal } from "@azure/msal-react";
import { useTranslation } from 'react-i18next';
import FileDownload from 'react-file-download';

const useDownloadAssetDialog = (props) => {
    const [isAssetDialogOpened, setIsAssetDialogOpened] = useState(false);
    const [assetList, setAssetList] = useState([]);
    const [asset, setAsset] = useState(null);
    const [selectedAssets, setSelectedAssets] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [snackMessage, setSnackMessage] = useState("");
    const [variant, setVariant] = useState("default");
    const [openSnack, setOpenSnack] = useState(false);
    const { instance } = useMsal();
    const { t } = useTranslation();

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
            postDownloadAssetRequest(token, payload)
                .then((res) => {
                    const fileName = payload?.fileNames;
                    if (res) {
                        if (fileName.length === 1) {
                            FileDownload(res.data, fileName);
                            setIsLoading(false);
                        }
                        else {
                            FileDownload(res.data, props.taskName + ".zip");
                            setIsLoading(false);
                        }
                    }
                })
                .catch((error) => {
                    setVariant(ERROR);
                    setSnackMessage(t("DownloadingFailed"));   
                    setOpenSnack(true);
                    setIsLoading(false);
                  });
        });
    };

    const handleSnackClose = (event, reason) => {
        if (reason === CLICK_AWAY) return;
        setOpenSnack(false);
      };

    const onDownloadCloseClick = () => {
        props.closeDialog();
    }


    return {
        onDownloadCloseClick, isAssetDialogOpened, setIsAssetDialogOpened, onDownloadClick, assetList, setAssetList, asset, setAsset, selectedAssets, setSelectedAssets, fileExport, isLoading, setIsLoading, snackMessage, setSnackMessage, openSnack, setOpenSnack, handleSnackClose, variant
    };
}

export default useDownloadAssetDialog;
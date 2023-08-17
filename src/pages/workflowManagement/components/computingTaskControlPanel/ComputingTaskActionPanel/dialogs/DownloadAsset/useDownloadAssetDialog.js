import { useState, useEffect } from "react";
import postAssetListRequest from "../../../../../../../core/services/executionService/assetListRequest";
import postDownloadAssetRequest from "../../../../../../../core/services/executionService/downloadAssetRequest";
import { sasApiRequest } from "../../../../../../../core/services/authService/authConfig";
import { getToken } from "../../../../../../../core/services/authService/authService";
import { ERROR } from "../../../../../../../core/constants";
import { useMsal } from "@azure/msal-react";
import { useTranslation } from 'react-i18next';
import FileDownload from 'react-file-download';
import { displaySnackBar } from "components/snackBar/store/snackBarSlice";
import { useDispatch } from "react-redux";

const useDownloadAssetDialog = (props) => {
    const [isAssetDialogOpened, setIsAssetDialogOpened] = useState(false);
    const [assetList, setAssetList] = useState([]);
    const [asset, setAsset] = useState(null);
    const [selectedAssets, setSelectedAssets] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const { instance } = useMsal();
    const { t } = useTranslation();
    const dispatch = useDispatch();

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
                    dispatch(displaySnackBar({
                        message: t("DownloadingFailed"),
                        variant: ERROR
                    }));
                    setIsLoading(false);
                });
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
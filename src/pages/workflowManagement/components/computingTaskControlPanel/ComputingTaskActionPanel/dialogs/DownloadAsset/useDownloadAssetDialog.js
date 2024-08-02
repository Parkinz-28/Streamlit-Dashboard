import { useState, useEffect } from "react";
import { useMsal } from "@azure/msal-react";
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import FileDownload from 'react-file-download';
import { ID } from "@core/constants";
import postAssetListRequest from "@core/services/executionService/assetListRequest";
import postDownloadAssetRequest from "@core/services/executionService/downloadAssetRequest";
import { sasApiRequest } from "@core/services/authService/authConfig";
import { getToken } from "@core/services/authService/authService";
import useSnackBarService from "@core/utilities/useSnackBarService";

const useDownloadAssetDialog = (props) => {
    const { displayErrorSnackBar } = useSnackBarService();
    const [isAssetDialogOpened, setIsAssetDialogOpened] = useState(false);
    const [assetList, setAssetList] = useState([]);
    const [asset, setAsset] = useState(null);
    const [selectedAssets, setSelectedAssets] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const { instance } = useMsal();
    const { t } = useTranslation();
    const [searchParams] = useSearchParams();

    const taskInstanceId = searchParams?.get(ID);

    const payload = {
        workspaceId: props.workspaceId,
        taskInstanceId: taskInstanceId,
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
    }, [props.workspaceId, taskInstanceId, props.fileNames, instance]);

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
            const payloadCopy = {
                workspaceId: payload?.workspaceId,
                taskInstanceId: payload?.taskInstanceId,
                nodeName: payload?.nodeName,
                fileNames: payload?.fileNames?.map(file => file?.fileName)
            }
            postDownloadAssetRequest(token, payloadCopy)
                .then((res) => {
                    const fileName = payloadCopy?.fileNames;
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
                    displayErrorSnackBar(t("DownloadingFailed"))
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
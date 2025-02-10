import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import FileDownload from 'react-file-download';

import { useMsal } from "@azure/msal-react";
import { ZIP_FORMAT, ID } from "@core/constants";
import postAssetListRequest from "@core/services/executionService/assetListRequest";
import postDownloadAssetRequest from "@core/services/executionService/downloadAssetRequest";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { getToken } from "@core/services/authService/authService";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { downloadSasUrl } from "@core/utilities/misc";

const useDownloadAssetDialog = (props) => {
    const { instance } = useMsal();
    const { t } = useTranslation();
    const { displayErrorSnackBar, displaySuccessSnackBar } = useSnackBarService();
    const [searchParams] = useSearchParams();
    const [assetList, setAssetList] = useState([]);
    const [selectedAssets, setSelectedAssets] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isListLoading, setIsListLoading] = useState(false);
    const workspaceId = useSelector((store) => store.workSpaceSaveInfo.workSpaceId);
    const label = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails.data?.label);
    const taskInstanceId = searchParams?.get(ID);

    const payload = {
        workspaceId: workspaceId,
        taskInstanceId: taskInstanceId,
        fileNames: selectedAssets,
        nodeName: label
    };

    useEffect(() => {
        getToken(instance, utilityServiceApiRequest).then((data) => {
            setIsListLoading(true);
            const token = data?.accessToken;
            postAssetListRequest(token, payload)
                .then((res) => {
                    const assets = res?.data?.blobFiles;
                    setAssetList(assets);
                    setSelectedAssets(assets);
                    setIsListLoading(false);
                })
        });
    }, [workspaceId, taskInstanceId, props.fileNames, instance]);

    const fileExport = (e, asset) => {
        const updatedSelectedAssets = e.target.checked
            ? [...selectedAssets, asset]
            : selectedAssets.filter((a) => a !== asset);
    
        setSelectedAssets(updatedSelectedAssets);
    };
    const handleSelectAll = () => {
        const updatedSelectedAssets = selectedAssets.length > 0 ? [] : assetList;
        setSelectedAssets(updatedSelectedAssets);
    };

    const onDownloadClick = (e) => {
        getToken(instance, utilityServiceApiRequest).then((data) => {
            const token = data?.accessToken;
            postDownloadAssetRequest(token, payload)
                .then((res) => {
                    const { isBackgroundRequest, fileDownloadUrl } = res || {};
                    if (!isBackgroundRequest && fileDownloadUrl) {
                        e.preventDefault(); // Prevent default anchor behavior
                        e.stopPropagation(); // Prevent event bubbling
                        downloadSasUrl(fileDownloadUrl);
                        setIsLoading(false);
                        return
                    } else if (isBackgroundRequest) {
                        displaySuccessSnackBar(t("SnackBar.DownloadRequestProcessing"));
                        onDownloadCloseClick();
                        return;
                    }
                    const fileName = payload?.fileNames;
                    if (res) {
                        if (fileName.length === 1) {
                            FileDownload(res.data, fileName[0]?.name);
                            setIsLoading(false);
                        }
                        else {
                            FileDownload(res.data, label + ZIP_FORMAT);
                            setIsLoading(false);
                        }
                    }
                })
                .catch((error) => {
                    displayErrorSnackBar(t("SnackBar.DownloadingFailed"))
                    setIsLoading(false);
                });
        });
    };

    const onDownloadCloseClick = () => {
        props.closeDialog();
    }


    return {
        onDownloadCloseClick, onDownloadClick, assetList, selectedAssets, fileExport, isLoading, setIsLoading,isListLoading, handleSelectAll
    };
}

export default useDownloadAssetDialog;
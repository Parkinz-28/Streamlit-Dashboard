import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useSearchParams } from 'react-router-dom';
import { getToken } from "@core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { sasApiRequest } from "@core/services/authService/authConfig";
import postAssetListRequest from "@core/services/executionService/assetListRequest";
import { setAssetList } from "../store/workspaceSlice";
import { ID } from "@core/constants";

const useHarmonicsOutputDataModel = (props) => {
    const [isAssetDialogOpened, setIsAssetDialogOpened] = useState(false);
    const dispatch = useDispatch();
    const [searchParams] = useSearchParams();

    const { instance } = useMsal();

    const numberOfFiles = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.numberOfFiles);
    const assetList = useSelector((state) => state.workspaceStore.assetList);
    const [isLoading, setIsLoading] = useState(true);
    const taskInstanceId = searchParams?.get(ID);

    const payload = {
        workspaceId: props.workspaceId,
        taskInstanceId: taskInstanceId,
        nodeName: props.taskName
    };
    useEffect(() => {
        getToken(instance, sasApiRequest).then((data) => {
            const token = data?.accessToken;
            postAssetListRequest(token, payload)
                .then((res) => {
                    dispatch(setAssetList(res?.data?.blobFiles));
                    setIsLoading(false);
                })
        }).catch((error) => {
            setIsLoading(false);
        })
    }, [props.workspaceId, taskInstanceId, instance]);

    const onDownloadClick = () => {
        setIsAssetDialogOpened(true);
    }

    const closeAsset = () => {
        setIsAssetDialogOpened(false);
    }

    return {
        closeAsset,
        onDownloadClick,
        isAssetDialogOpened,
        numberOfFiles,
        assetList,
        isLoading
    };
};

export default useHarmonicsOutputDataModel;
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { getToken } from "@core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import postAssetListRequest from "@core/services/executionService/assetListRequest";
import { setAssetList } from "../store/workspaceSlice";

const useHarmonicsOutputDataModel = (props) => {
    const [isAssetDialogOpened, setIsAssetDialogOpened] = useState(false);
    const dispatch = useDispatch();

    const { instance } = useMsal();

    const numberOfFiles = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.numberOfFiles);
    const assetList = useSelector((state) => state.workspaceStore.assetList);
    const [isLoading, setIsLoading] = useState(true);
    const payload = {
        workspaceId: props.workspaceId,
        taskInstanceId: props.taskInstanceId,
        nodeName: props.taskName
    };
    useEffect(() => {
        getToken(instance, utilityServiceApiRequest).then((data) => {
            const token = data?.accessToken;
            postAssetListRequest(token, payload)
                .then((res) => {
                    dispatch(setAssetList(res?.data?.blobFiles));
                    setIsLoading(false);
                })
        }).catch((error) => {
            setIsLoading(false);
        })
    }, [props.workspaceId, props.taskInstanceId, instance]);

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
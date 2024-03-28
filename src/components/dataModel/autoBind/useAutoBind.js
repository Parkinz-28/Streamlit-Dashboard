import { useEffect, useState } from "react";
import { useSelector, useDispatch } from 'react-redux';
import { closeAutoBind, addNewSource, loadSourceDetails, validateSources } from './store/autoBindSlice';
import { GET_AUTOBIND_SOURCES } from "@core/services/dataService/workSpace/queries";
import { useMutation } from "@apollo/client";

const useAutoBind = () => {
    const dispatch = useDispatch();
    const [isSourcesLoading, setIsSourcesloading] = useState(true);
    const [getAutoBindSourcesData] = useMutation(GET_AUTOBIND_SOURCES, { fetchPolicy: 'no-cache' });
    const TargetInstance = useSelector((state) => state.workspaceStore?.canvas?.selectedNode?.nodeDetails);
    const workSpaceId = useSelector((state) => state.workSpaceSaveInfo?.workSpaceId);

    const { open, canAddSource } = useSelector(
        (state) => {
            const store = state.autoBindStore;

            return {
                open: store.open,
                sourceSuggestions: store.sourceSuggestions,
                canAddSource: store.canAddSource
            }
        }
    );
    useEffect(() => {
        if (open) {
            setIsSourcesloading(true);
            getAutoBindSourcesData({
                variables: {
                    workspaceid: workSpaceId,
                    taskinstanceid: TargetInstance?.id
                }
            },
                {
                    fetchPolicy: 'network-only'
                }).then((res) => {
                    setIsSourcesloading(false);
                    if (res?.data) {
                        dispatch(loadSourceDetails(res?.data?.fn_get_auto_bind_sources))
                    }
                })
        }
    }, [open]);

    const onCloseClickHandler = () => {
        dispatch(closeAutoBind());
    }
    const onSubmitClickHandler = () => {
        dispatch(validateSources());
    }
    const onAddSource = () => {
        dispatch(addNewSource())
    }

    return {
        onCloseClickHandler,
        onSubmitClickHandler,
        onAddSource,
        workSpaceId,
        TargetInstance,
        open,
        canAddSource,
        isSourcesLoading
    };
};

export default useAutoBind;

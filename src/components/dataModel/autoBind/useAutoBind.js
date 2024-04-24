import { useEffect, useState } from "react";
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from "react-i18next";
import { closeAutoBind, addNewSource, loadSourceDetails, setErrorState } from './store/autoBindSlice';
import { GET_AUTOBIND_SOURCES } from "@core/services/dataService/workSpace/queries";
import { useMutation } from "@apollo/client";
import { updatedBindingValueInControlPanel, autoSaveDraft } from "@pages/workflowManagement/components/store/workspaceSlice";
import { VALUE } from "@core/constants";
import useSnackBarService from "@core/utilities/useSnackBarService";

const useAutoBind = () => {
    const dispatch = useDispatch();
    const { t } = useTranslation();
    const { displaySuccessSnackBar } = useSnackBarService();
    const [isSourcesLoading, setIsSourcesloading] = useState(true);
    const [getAutoBindSourcesData] = useMutation(GET_AUTOBIND_SOURCES, { fetchPolicy: 'no-cache' });
    const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
    const TargetInstance = useSelector((state) => state.workspaceStore?.canvas?.selectedNode?.nodeDetails);
    const workSpaceId = useSelector((state) => state.workSpaceSaveInfo?.workSpaceId);
    const inputMetaDataDetails = useSelector(
        (state) => state.workspaceStore.canvas.selectedNode.InputMetadata
    );
    const { open, sourceSuggestions, canAddSource, appliedMappings, selectedSourceNodes } = useSelector(
        (state) => {
            return {
                open: state.autoBindStore.open,
                sourceSuggestions: state.autoBindStore.sourceSuggestions,
                canAddSource: state.autoBindStore.canAddSource,
                selectedSourceNodes: state.autoBindStore.selectedSourceNodes,
                appliedMappings: state.autoBindStore.mappings.appliedMappings || []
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
        if (sourceSuggestions.length === 0) {
            dispatch(setErrorState(true));
            return;
        }
        const hasAnyUnSelectedSource = selectedSourceNodes.find((node) => node.sourceInstance === null) || false;
        if (hasAnyUnSelectedSource) {
            dispatch(setErrorState(true));
            return;
        }
        let [applied, skipped] = [0, 0];
        if (appliedMappings.length > 0) {
            let defaultAliasKey = "V1";
            let tempBindingKeys = parseInt(
                Object.keys(inputMetaDataDetails?.aliases)
                    ?.pop()
                    ?.replace("V", "")
            ) || 0;

            let sourceNodes = [];
            appliedMappings.forEach((map) => {
                const targetGroupKey = map.target_group;
                if (map.validdatabinding) {
                    applied = applied + 1;
                    const newAliasNumber = tempBindingKeys + 1;
                    let metaDataKey =
                        tempBindingKeys?.length === 0
                            ? defaultAliasKey
                            : `V${newAliasNumber}`;

                    const newValue = {
                        value: `[[${metaDataKey}]]`
                    };
                    tempBindingKeys = tempBindingKeys + 1;
                    sourceNodes = [...sourceNodes, map.sourcenodeid];
                    dispatch(
                        updatedBindingValueInControlPanel({
                            groupKey: targetGroupKey,
                            parameterKey: map.target_param_key,
                            valueKey: VALUE,
                            updateKey: VALUE,
                            value: newValue,
                            metaDataKey: metaDataKey,
                            aliasesData: {
                                sourceNodeId: map.sourcenodeid,
                                path: map.source_param_key,
                                sourceValue: null,
                                origin: map.source_type,
                                sourceUnit: null,
                                valueType: null,
                                name: null,
                            },
                        })
                    );
                }
                else {
                    skipped = skipped + 1;
                }
            })
            if (sourceNodes.length > 0) {
                sourceNodes.forEach((nodeId)=>{
                    getCanvasDetails.createEdgesFunction(nodeId.toString());
                })
            }
        }
        const message = getDisplayMessage(applied, skipped);
        if (applied > 0) {
            dispatch(autoSaveDraft());
        }
        else {
            dispatch(closeAutoBind());
        }
        displaySuccessSnackBar(message);
    }

    const getDisplayMessage = (applied, skipped) => {
        if (applied === 0) {
            return `${t("No")}" ${t("ParametersBoundedMessage")}`;
        }
        if (skipped === 0) {
            return `${applied} ${t("ParametersBoundedMessage")}`;
        }
        return `${applied} ${t("ParametersBoundedMessage")}, ${skipped} ${t("Skipped")}`;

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

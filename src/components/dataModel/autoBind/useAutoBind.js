import { useEffect, useState } from "react";
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from "react-i18next";
import { closeAutoBind, addNewSource, loadSourceDetails, setErrorState, updateLoadingDataStatus } from './store/autoBindSlice';
import { GET_AUTOBIND_SOURCES } from "@core/services/dataService/workSpace/queries";
import { useLazyQuery } from "@apollo/client";
import { processAutoBindings, autoSaveDraft } from "@pages/workflowManagement/components/store/workspaceSlice";
import { VALUE, TEXTBOX, DEFAULT_ALIAS, ALIAS_START, ALIAS_END, ALIAS_PREFIX } from "@core/constants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { setWorkSpaceStatus } from "@pages/workflowManagement/workspaceManagementSlice";
import { convertBindingValueToString } from "@core/utilities/misc";

const useAutoBind = () => {
    const dispatch = useDispatch();
    const { t } = useTranslation();
    const { displaySuccessSnackBar } = useSnackBarService();
    const [isSourcesLoading, setIsSourcesloading] = useState(true);
    const [buttonLoader, setButtonLoader] = useState(false);
    const [getAutoBindSourcesData] = useLazyQuery(GET_AUTOBIND_SOURCES, { fetchPolicy: 'no-cache' });
    const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
    const TargetInstance = useSelector((state) => state.workspaceStore?.canvas?.selectedNode?.nodeDetails);
    const workSpaceId = useSelector((state) => state.workSpaceSaveInfo?.workSpaceId);
    const inputMetaDataDetails = useSelector(
        (state) => state.workspaceStore.canvas.selectedNode.InputMetadata
    );
    const targetInputModel = useSelector((state) => state.workspaceStore?.canvas?.selectedNode?.Input?.Input_jsonb);
    const initParamObject = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.initInputValues);
    const { isDataLoading, open, sourceSuggestions, canAddSource, appliedMappings, selectedSourceNodes, includeAutoSaveDraft, submitCallBackFunc } = useSelector(
        (state) => {
            return {
                isDataLoading: state.autoBindStore.isDataLoading,
                open: state.autoBindStore.open,
                sourceSuggestions: state.autoBindStore.sourceSuggestions,
                canAddSource: state.autoBindStore.canAddSource,
                selectedSourceNodes: state.autoBindStore.selectedSourceNodes,
                appliedMappings: state.autoBindStore.mappings.appliedMappings || [],
                includeAutoSaveDraft: state.autoBindStore.includeAutoSaveDraft,
                submitCallBackFunc: state.autoBindStore.submitCallBackFunc
            }
        }
    );

    useEffect(() => {
        if (open) {
            setIsSourcesloading(true);
            dispatch(updateLoadingDataStatus(true));
            getAutoBindSourcesData({
                variables: {
                    workspaceid: workSpaceId,
                    taskinstanceid: TargetInstance?.id
                }
            },
                {
                    fetchPolicy: 'network-only'
                }).then((res) => {
                    dispatch(updateLoadingDataStatus(false));
                    setIsSourcesloading(false);
                    if (res?.data) {
                        dispatch(loadSourceDetails(res?.data?.fn_get_auto_bind_sources))
                    }
                }).catch(()=>{
                    dispatch(updateLoadingDataStatus(false));
                })
        }
    }, [open]);

    const onCloseClickHandler = () => {
        dispatch(closeAutoBind());
    }
    const getValueByPath = (model, path) => {
        return path?.split('.')
            .reduce((acc, key) => (acc?.[key] !== undefined) ? acc[key] : undefined, model)
    }
    const onSubmitClickHandler = () => {
        if (sourceSuggestions.length === 0) {
            setButtonLoader(false);
            dispatch(setErrorState(true));
            return;
        }
        const hasAnyUnSelectedSource = selectedSourceNodes.find((node) => node.sourceInstance === null) || false;
        if (hasAnyUnSelectedSource && selectedSourceNodes?.length === 1) {
            setButtonLoader(false);
            dispatch(setErrorState(true));
            return;
        }
        setTimeout(() => {
            if (submitCallBackFunc) {
                setButtonLoader(false);
                submitCallBackFunc(appliedMappings);
                dispatch(setWorkSpaceStatus(false));
                return;
            }
            let [applied, skipped] = [appliedMappings.length, 0];
            if (appliedMappings.length > 0 && submitCallBackFunc == null) {
                applied = 0;
                let defaultAliasKey = DEFAULT_ALIAS;
                let tempBindingKeys = parseInt(
                    Object.keys(inputMetaDataDetails?.aliases)
                        ?.pop()
                        ?.replace(ALIAS_PREFIX, "")
                ) || 0;

                let sourceNodes = [];
                let deleteEdgeSourceNodeIds = [];
                let bindingsToBeProcessed = [];
                let bindingsToBeRemoved = [];
                appliedMappings.forEach((map) => {
                    const targetGroupKey = map.target_group;
                    if (map.validdatabinding) {
                        const property = getValueByPath(targetInputModel, `${targetGroupKey}.${map.target_param_key}.${VALUE}`);
                        const param = initParamObject[map.target_param_key];
                        if (property.ui_type === TEXTBOX) {
                            const value = param?.value;
                            const isBinding = value?.toString()?.includes(ALIAS_START);
                            if (isBinding) {
                                const bindingKey = value.replace(ALIAS_START, "").replace(ALIAS_END, "");
                                const binding = inputMetaDataDetails?.aliases[bindingKey]
                                bindingsToBeRemoved.push({
                                    groupKey: targetGroupKey,
                                    parameterKey: map.target_param_key,
                                    valueKey: VALUE,
                                    updateKey: VALUE,
                                    valueToBeDeleted: bindingKey,
                                })
                                deleteEdgeSourceNodeIds = [...deleteEdgeSourceNodeIds, binding?.sourceNodeId.toString()];
                            }
                        }
                        applied = applied + 1;
                        const newAliasNumber = tempBindingKeys + 1;
                        let metaDataKey =
                            tempBindingKeys?.length === 0
                                ? defaultAliasKey
                                : `${ALIAS_PREFIX}${newAliasNumber}`;

                        const newValue = {
                            value: `${ALIAS_START}${metaDataKey}${ALIAS_END}`
                        };
                        tempBindingKeys = tempBindingKeys + 1;
                        sourceNodes = [...sourceNodes, map.sourcenodeid];
                        bindingsToBeProcessed.push({
                            groupKey: targetGroupKey,
                            parameterKey: map.target_param_key,
                            valueKey: VALUE,
                            updateKey: VALUE,
                            value: newValue,
                            metaDataKey: metaDataKey,
                            aliasesData: {
                                sourceNodeId: map?.sourcenodeid,
                                path: map?.source_param_key,
                                sourceValue: convertBindingValueToString(map?.source_value) || null,
                                origin: map?.source_type,
                                sourceUnit: map?.source_guiunit || null,
                                valueType: map?.value_type || null,
                                name: map?.source_param_key_displayname,
                            },
                        })
                    }
                    else {
                        skipped = skipped + 1;
                    }
                })
                if (bindingsToBeProcessed.length > 0 || bindingsToBeRemoved.length > 0) {
                    dispatch(processAutoBindings({ bindingsToBeProcessed, bindingsToBeRemoved }));
                }
                let deleteNodes = null;
                if (deleteEdgeSourceNodeIds.length > 0) {
                    deleteNodes = deleteEdgeSourceNodeIds.map((nodeId) => { return nodeId.toString() })
                }
                if (sourceNodes.length > 0) {
                    const nodeIds = sourceNodes.map((id) => { return { id: id.toString() }  })
                    getCanvasDetails.createEdgesFunction(nodeIds, null, deleteNodes);
                }
                dispatch(setWorkSpaceStatus(false));
            }
            const message = getDisplayMessage(applied, skipped);
            setButtonLoader(false);
            dispatch(closeAutoBind());
            if (applied > 0 && includeAutoSaveDraft) {
                dispatch(autoSaveDraft());
            }
            displaySuccessSnackBar(message);
        }, 10)
    }

    const getDisplayMessage = (applied, skipped) => {
        if (applied === 0) {
            return `${t("No")} ${t("ParametersBoundedMessage")}`;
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
        isDataLoading,
        workSpaceId,
        TargetInstance,
        open,
        canAddSource,
        isSourcesLoading,
        appliedMappings,
        selectedSourceNodes,
        buttonLoader,
        setButtonLoader
    };
};

export default useAutoBind;

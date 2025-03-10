import React from 'react';
import { CloseXS } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import { useTranslation } from "react-i18next";
import { HvDropdown, HvLoading, HvTypography, HvWarningText } from "@hitachivantara/uikit-react-core";
import TaskControlIcon from '../../TaskControlIcon/TaskControlIcon';
import styles from "./styles";
import useAutoBindSources from './useAutoBindSources';
import { taskExecutionStatus, sourceTypes } from '@core/enums';
import { Add } from "@hitachivantara/uikit-react-icons";
import PropTypes from "prop-types";
import { UP, RIGHTARROW, DISABLED, BINDINGDOTTED } from '@core/constants';
import { HvButtonWrapper, HvDropDownMenuWrapper, HvDropdownWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';

const AutoBindSources = (props) => {
    const { t } = useTranslation();
    const classes = styles;
    const {
        openPrecedenceMenu,
        getBindingsCount,
        onDeleteSourceNode,
        onSourceChange,
        hasError,
        sourceSuggestions,
        selectedSourceNodes,
        getCanvasDetails,
        targetStation,
        handleSourceColumnChange,
        setToggle,
    } = useAutoBindSources(props);
    const isLastParameterIndex = selectedSourceNodes.length - 1;

    const hasUnSelectedSource = selectedSourceNodes.find((node) => node.sourceInstance === null) || 0;
    const suggestionData = () => {
        const result = [...sourceSuggestions]
            .filter((node) => {
                if(node?.type === sourceTypes.task) {
                    return !selectedSourceNodes.some((item) => item.sourceInstance?.label === node?.label)
                } else {                 
                    const selectedData = selectedSourceNodes?.filter(item => item?.sourceInstance && item?.sourceInstance?.label === node?.label)
                    .map(item => item?.sourceInstance?.selectedSubValue)
                    let subList = [];

                    if(node?.type === sourceTypes.integrator){
                        subList = node?.columns?.filter(col => !selectedData?.includes(col?.sourceDisplayName))
                    }
                    if(node?.type === sourceTypes.mmnt){
                        subList = node?.groups?.filter(col => !selectedData?.includes(col?.sourceDisplayName))
                    }
                    return subList?.length > 0
                }
            })           
            .sort((a, b) =>
                a.label.localeCompare(b.label, "en", {
                    numeric: true,
                })
            )
            .map((arr) => {
                let isDisabled =
                    arr?.status === taskExecutionStatus.Uninitialized ||
                        ((arr?.status === taskExecutionStatus.NotSaved ||
                            arr?.status === undefined)
                        )
                        ? true
                        : false;
                return {
                    id: arr.id,
                    stationShortName: arr.id ? getCanvasDetails?.reactFlowInstance?.getNode(arr.id.toString())?.data?.station : null,
                    label: (
                        <TaskControlIcon
                            type={arr?.type}
                            Status={arr?.status}
                            label={arr?.label}
                            id={arr.id}
                            disabledTask={isDisabled}
                            station={getCanvasDetails?.reactFlowInstance?.getNode(arr?.id?.toString())?.data?.station}
                        />
                    ),
                    taskName: arr?.label,
                    status: arr?.status,
                    searchValue: arr?.label.trim(),
                    type: arr?.type?.toString()?.trim(),
                    disabled: isDisabled,
                };
            }) 
            .sort((stationA, stationB) => {
                const compareByTargetStation = (a, b, targetStation) => {
                    if (a === targetStation && b !== targetStation) return -1;
                    if (b === targetStation && a !== targetStation) return 1;
                    return 0;
                };

                const compareByPresence = (a, b) => {
                    if (a === null && b !== null) return 1;
                    if (b === null && a !== null) return -1;
                    return 0;
                };

                const compareByShortName = (a, b) => {
                    if (a && b) {
                        const targetComparison = compareByTargetStation(a, b, targetStation);
                        if (targetComparison !== 0) return targetComparison;

                        const presenceComparison = compareByPresence(a, b);
                        if (presenceComparison !== 0) return presenceComparison;

                        return a.localeCompare(b);
                    }
                    return 0;
                };

                const stationShortNameComparison = compareByShortName(stationA.stationShortName, stationB.stationShortName);
                if (stationShortNameComparison !== 0) return stationShortNameComparison;

                return stationA.taskName.localeCompare(stationB.taskName);
            });

        return result;
    };

    const prepareRightArrow = (sourceNode, index) => {
        const isUp = index > 0 ? UP : '';
        if (sourceNode?.sourceInstance === null) {
            return <img alt="" src={ICONS[`${BINDINGDOTTED + isUp}`]}></img>
        }
        const bindingCount = getBindingsCount(sourceNode);
        let rightArrow = <img alt="" src={bindingCount === 0 ? ICONS[`${RIGHTARROW}_${DISABLED + isUp}`] : ICONS[RIGHTARROW + isUp]}></img>

        if (index > 0) {
            rightArrow = (<div className={classes.columnDirection}>
                <img alt="" src={bindingCount === 0 ? ICONS[`${RIGHTARROW}_${DISABLED + isUp}`] : ICONS[RIGHTARROW + isUp]}></img>
                <div></div>
            </div>)
        }

        return (<div className={classes.bindingContainer}>
            <img alt="" src={bindingCount === 0 ? ICONS.LINE_DISABLED : ICONS.LINE}></img>
            <div id="count" className={bindingCount ? classes.bindingCount : classes.bindingWithOutCount}>
                <span>{bindingCount}</span><img alt='' src={ICONS.ATICONBLUE} />
            </div>
            {rightArrow}
        </div>)
    }

    const isSingleDropdown = !props.canAddSource && selectedSourceNodes?.length === 1

    const dropDownList = (index, sourceNode) => {
        return [
            {
                label: t("Autobind.MoveUpPrecedency"),
                name: "MOVE_UP",
                disabled: index === 0,
                icon: (
                    <div><img alt="" src={ICONS.UPARROW}></img></div>
                ),
                source: sourceNode
            },
            {
                label: t("Autobind.MoveDownPrecedency"),
                name: "MOVE_DOWN",
                disabled: index === selectedSourceNodes.length - (hasUnSelectedSource ? 2 : 1),
                icon: (
                    <div><img alt="" src={ICONS.DOWNARROW}></img></div>
                ),
                source: sourceNode
            },
        ]
    }

    const loadGroupAndColumns = (sourceNode, index) => {
        
        const sourceNodeId = sourceNode.sourceInstance.nodeId;
        const sourceData = sourceSuggestions.find((suggestion) => suggestion.id === sourceNodeId)
        const subSuggestions = sourceData?.columns || sourceData?.groups || [];
        if(subSuggestions.length === 0){
            return <></>
        }
        if (sourceNode?.sourceInstance?.selectedSubValue.length > 0 && isLastParameterIndex !== index) {
            return (
                 <div className={classes.sourcesDropdown}>
                <HvTypography className={classes.sourceWrapper}>
                    {sourceNode?.sourceInstance?.selectedSubValue}
                </HvTypography>
            </div>)
        }
        let placeHolderText =  t('Placeholders.SelectColumn');
        if(sourceNode.sourceInstance?.type === sourceTypes.mmnt){
            placeHolderText = t('Placeholders.SelectGroup')
        }
        const sourceSelectedColumn = sourceNode.sourceInstance?.selectedSubValue; 
        const existingSources = selectedSourceNodes.filter((node)=>{ return node.sourceInstance?.nodeId === sourceNodeId}) || [];
        const existingColumns = existingSources?.map((node)=>{ return node?.sourceInstance?.selectedSubValue}) || [];
        const subselections = existingColumns.filter((c)=> c !== sourceSelectedColumn);
        const ss = sourceSuggestions.find((s)=>{ return s.id === sourceNodeId});
        const sourceAllColumns = ss?.columns || ss?.groups || [];
        const filteredColumns = sourceAllColumns.filter((al)=> !subselections.includes(al.sourceDisplayName)) || [];

        const hassuggestions= filteredColumns.map(item => {
            return {
                ...item,
                key: item?.key,
                label: item?.sourceDisplayName,
                selected: item?.sourceDisplayName === sourceSelectedColumn
            }
        })
        return (<HvDropdownWrapper {...AccessData.autoBindAccess} accessType={AccessType.enablement}
            placeholder={placeHolderText}
            className={classes.columndrodownBox}
            id={"column-selection"}
            classes={{ rootList: classes.rootDropdown }}
            values={hassuggestions}
            onChange={(node) => handleSourceColumnChange(node, sourceNode)}
        />)

    }

    return (<>
        <div className={classes.labelText}>
            <HvTypography className={classes.textItem} variant="highlight" data-automation-tag='source-label'>
                {t("Global.Sources")}  <HvTypography className={classes.infoText} variant='highlight'>{t("Autobind.InOrderOfPrecedency")}</HvTypography>
            </HvTypography>
        </div>
        {props?.isSourcesLoading && <HvLoading></HvLoading>}
        {!props?.isSourcesLoading && <>
            {sourceSuggestions?.length === 0 && <div className={classes.flexDisplay}>
                <HvDropdown {...AccessData.autoBindAccess} className={classes.dropdownMenu} placeholder={t("Placeholders.NoCompatibleTasksErrorMessage")} disabled />
                {prepareRightArrow({ sourceInstance: null }, 0)}
            </div>}
            {selectedSourceNodes?.length > 0 && sourceSuggestions?.length > 0 &&
                [...selectedSourceNodes]?.sort((a, b) => a?.precedence - b?.precedence)
                    .map((sourceNode, index) => {
                        const noOfSourceNodesIsOne = sourceNode?.precedence?.toString().length;
                        if (sourceNode.sourceInstance === null) {
                            return <div key={sourceNode.precedence}>
                                <div className={classes.flexDisplay}>
                                    <HvDropdownWrapper {...AccessData.autoBindAccess} accessType={AccessType.enablement} 
                                        placeholder={t("Placeholders.Select_Task")}
                                        className={isSingleDropdown ? classes.singleDropdown : classes.drodownBox}
                                        id={"autoBindNodeTask"}
                                        classes={{ rootList: classes.rootDropdown }}
                                        values={suggestionData()}
                                        onChange={(node) => onSourceChange(node, sourceNode.precedence)}
                                        showSearch
                                        onToggle={(e, open) => setToggle(open)}
                                    />
                                    {prepareRightArrow(sourceNode, index)}
                                </div>
                            </div>
                        }
                        else {
                            return <div className={classes.sourceDropdown} key={sourceNode.precedence} >
                                <div className={classes.flexDisplay}>
                                <span className={noOfSourceNodesIsOne === 1 ? classes.rightMargin : classes.serialNo}>{sourceNode.precedence}</span>
                                <div className={classes.wrapper}>
                                    <div className={classes.taskIcon}>
                                        <TaskControlIcon
                                            type={sourceNode.sourceInstance?.type}
                                            Status={sourceNode.sourceInstance?.status}
                                            label={sourceNode.sourceInstance?.label}
                                            id={sourceNode.sourceInstance.nodeId}
                                            station={getCanvasDetails?.reactFlowInstance?.getNode(sourceNode.sourceInstance.nodeId.toString())?.data?.station}
                                            disabledTask={false}
                                        />
                                    </div>
                                    <div className={classes.actionBtn}>
                                        {
                                            selectedSourceNodes?.length >= 2 &&
                                            <HvDropDownMenuWrapper {...AccessData.autoBindAccess} accessType={AccessType.visibility}
                                                className={classes.moreActionsButton}
                                                classes={{ root: classes.root, baseContainer: classes.baseContainer }}
                                                placement="left"
                                                onClick={(e, item) => {
                                                    openPrecedenceMenu(item);
                                                }}
                                                disablePortal={true}
                                                keepOpened={false}
                                                dataList={dropDownList(index, sourceNode)}
                                                id="dropdown-menus"
                                            />

                                        }


                                        <HvButtonWrapper {...AccessData.autoBindAccess} accessType={AccessType.visibility} variant="secondaryGhost"  id="removeSource" icon className={classes.closeBtn} onClick={() => { onDeleteSourceNode(sourceNode); }} ><CloseXS size="S"></CloseXS>
                                        </HvButtonWrapper>
                                    </div>
                                </div>
                                {prepareRightArrow(sourceNode, index)}
                                </div>
                                <div >
                                {loadGroupAndColumns(sourceNode,index)}
                                </div>
                            </div>
                        }
                    })
            }
            {   sourceSuggestions?.length > 0 && hasError?.sourceError &&
                <div><HvWarningText className={classes.warningAlert} isVisible={true}>{t("Autobind.SelectSourceTask")}</HvWarningText></div>
            }
            {   sourceSuggestions?.length === 0 && hasError?.sourceError &&
                <div><HvWarningText className={classes.warningAlert} isVisible={true}>{t("Autobind.NoSourcesParameterMessage")}</HvWarningText></div>
            }
            {
                hasError?.columnSourceError &&
                <div><HvWarningText className={classes.warningAlert} isVisible={true}>{t("Autobind.NoSourcesColumnParameterMessage")}</HvWarningText></div>
            }
            <div className={classes.addSourceButton}>
                <HvButtonWrapper {...AccessData.autoBindAccess} accessType={AccessType.visibility}
                    id={"AddSource"}
                    variant="secondaryGhost"
                    startIcon={<Add />}
                    onClick={() => {
                        props.onAddSource()
                    }}
                    disabled={!props.canAddSource}
                >
                    {t("Autobind.AddSource")}
                </HvButtonWrapper>
            </div>
        </>
        }

    </>)
};

AutoBindSources.propTypes = {
    canAddSource: PropTypes.bool
};

export default React.memo(AutoBindSources);
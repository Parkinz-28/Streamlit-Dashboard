import React from 'react';
import { CloseXS } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import { useTranslation } from "react-i18next";
import { HvButton, HvDropdown, HvDropDownMenu, HvLoading, HvTypography, HvWarningText } from "@hitachivantara/uikit-react-core";
import TaskControlIcon from '../../TaskControlIcon/TaskControlIcon';
import useStyles from "./styles";
import useAutoBindSources from './useAutoBindSources';
import { taskExecutionStatus } from '@core/enums';
import { Add } from "@hitachivantara/uikit-react-icons";

const AutoBindSources = (props) => {
    const { t } = useTranslation();
    const classes = useStyles();
    const {
        openPanel,
        getBindingsCount,
        onDeleteSourceNode,
        onSourceChange,
        hasError,
        sourceSuggestions,
        selectedSourceNodes
    } = useAutoBindSources(props);

    const suggestionData = () => {
        const result = [...sourceSuggestions]
            .filter((node) => !selectedSourceNodes.some((item) => item.sourceInstance?.label === node?.label))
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
                    label: (
                        <TaskControlIcon
                            type={arr?.type}
                            Status={arr?.status}
                            label={arr?.label}
                            id={arr.id}
                            disabledTask={isDisabled}
                        />
                    ),
                    taskId: arr?.taskId,
                    status: arr?.status,
                    groupID: arr?.groupID,
                    searchValue: arr?.label.trim(),
                    type: arr?.type?.toString()?.trim(),
                    disabled: isDisabled,
                };
            });
        return result;
    };

    return (<>

        <div className={classes.labelText}>
            <HvTypography className={classes.textItem} variant="highlight" id='source-label'>
                {t("Sources")}  <HvTypography className={classes.infoText} variant='highlight'>{t("InOrderOfPrecedency")}</HvTypography>
            </HvTypography>
        </div>
        {props?.isSourcesLoading && <HvLoading></HvLoading>}
        {!props?.isSourcesLoading && <>
            {sourceSuggestions?.length === 0 && <div className={classes.flexDisplay}>
                <HvDropdown className={classes.dropdownMenu} placeholder={t("NoCompatibleTasksErrorMessage")} />
                <div className={classes.bindingContainer}>
                    <img alt="" src={ICONS.DOTTEDLINE}></img>
                    <div id="count" className={classes.bindingNoCount}>
                        <span>@</span></div>
                    <img alt="" src={ICONS.DOTTEDRIGHTARROW}></img>
                </div>
            </div>}
            {selectedSourceNodes?.length > 0 &&
                [...selectedSourceNodes]?.sort((a, b) => a?.precedence - b?.precedence)
                    .map((sourceNode, index) => {
                        if (sourceNode.sourceInstance === null) {
                            return <div key={sourceNode.precedence}>
                                <div className={classes.flexDisplay}>
                                    <HvDropdown
                                        maxHeight={180}
                                        placeholder={t("Select_Task")}
                                        className={classes.drodownBox}
                                        id={"nodeTask"}
                                        classes={{ rootList: classes.rootDropdown }}
                                        values={suggestionData()}
                                        onChange={(node) => onSourceChange(node, sourceNode.precedence)}
                                        showSearch
                                    />
                                    <div className={classes.bindingContainer}>
                                        <img alt="" src={ICONS.DOTTEDLINE}></img>
                                        <div id="count" className={classes.bindingNoCount}>
                                            <span>@</span></div>
                                        <img alt="" src={ICONS.DOTTEDRIGHTARROW}></img>
                                    </div>
                                </div>
                            </div>
                        }
                        else {
                            return <div key={sourceNode.precedence} className={classes.flexDisplay}>
                                <span className={classes.rightMargin}>{sourceNode.precedence}</span>
                                <div className={classes.wrapper}>
                                    <div className={classes.taskIcon}>
                                        <TaskControlIcon
                                            type={sourceNode.sourceInstance?.type}
                                            Status={sourceNode.sourceInstance?.status}
                                            label={sourceNode.sourceInstance?.label}
                                            id={sourceNode.sourceInstance.id}
                                            disabledTask={false}
                                        />
                                    </div>
                                    <div className={classes.actionBtn}>
                                        <HvDropDownMenu
                                            className={classes.moreActionsButton}
                                            classes={{root: classes.root}}
                                            placement="left"
                                            onClick={(e, item) => {
                                                openPanel(item);
                                            }}
                                            disablePortal={true}
                                            keepOpened={false}
                                            dataList={[
                                                {
                                                    label: t("MoveUpPrecedency"),
                                                    name: "MOVE_UP",
                                                    disabled: index === 0,
                                                    icon: (
                                                        <img alt="" src={ICONS.UPARROW}></img>
                                                    ),
                                                    source: sourceNode
                                                },
                                                {
                                                    label: t("MoveDownPrecedency"),
                                                    name: "MOVE_DOWN",
                                                    disabled: index === selectedSourceNodes.length - 1,
                                                    icon: (
                                                        <img alt="" src={ICONS.DOWNARROW}></img>
                                                    ),
                                                    source: sourceNode
                                                },
                                            ]}
                                            id="dropdown-menus"
                                        />

                                        <HvButton category="ghost" icon className={classes.rightMargin} onClick={() => { onDeleteSourceNode(sourceNode); }} ><CloseXS iconSize="S"></CloseXS>
                                        </HvButton>
                                    </div>
                                </div>
                                <div className={classes.bindingContainer}>
                                    <img alt="" src={ICONS.LINE}></img>
                                    <div id="count" className={classes.bindingCount}>
                                        <span>{getBindingsCount(sourceNode)}</span><span>@</span></div>
                                    <img alt="" src={ICONS.RIGHTARROW}></img>
                                </div>
                            </div>
                        }
                    })
            }
            {hasError &&
                <div><HvWarningText className={classes.warningAlert} isVisible={true}>{t("NoSourcesParameterMessage")}</HvWarningText></div>
            }
            <div className={classes.addSourceButton}>
                <HvButton
                    id={"AddSource"}
                    category="ghost"
                    startIcon={<Add />}
                    onClick={() => {
                        props.onAddSource()
                    }}
                    disabled={!props.canAddSource}
                >
                    {t("AddSource")}
                </HvButton>
            </div>
        </>
        }

    </>)
};

export default AutoBindSources;
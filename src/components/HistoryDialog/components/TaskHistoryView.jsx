import React from "react";
import {
    HvLoading, HvDialogContent, HvTypography, HvTimeAgo,
    HvTag,
    theme
} from "@hitachivantara/uikit-react-core";
import { styles } from './styles';
import { ICONS } from "@assets/icons/icons";
import { Add, Play, Save, Edit, Next } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { TASK_CREATED, GATOR_CREATED, SAVE_DRAFT, DISCARD_DRAFT, CALCULATED, NEW_CALCULATION, MARK_COMPLETED, AGGREGATOR, WORKSPACE, DUPLICATEPROJECT, COPY_PASTE_NODE, MCA, RESET, TASK_AND_GATOR_UPGRADE_ACTIONS,TASK_AND_GATOR_UPGRADE } from "@core/constants";
import useHistoryDialog from "../useHistoryDialog";



const TaskHistoryView = (props) => {
    const styling = styles;
    const { t } = useTranslation();
    const {
        taskData,
        taskResponse,
        taskInitialData,
        taskLastSeen,
        taskComponentName
    } = useHistoryDialog(props);
    
    const renderUserName = (task) => {
        return (
            <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                {task.changed_by?.given_name}  {task.changed_by?.family_name}
            </HvTypography>
        );
    };

    const renderTaskDate = (task) => {
        const taskDate = task?.updated_at + "+00:00";
        return (
            <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                <HvTimeAgo className={styling.timeStamp} timestamp={new Date(taskDate).getTime()} id="time-date"/>
            </HvTypography>
        );
    };

    let nodeAddedIcon = ICONS.COMPUTINGTASK
    if (taskComponentName === AGGREGATOR[1]) {
        nodeAddedIcon = ICONS.AGGICON
    } else if (taskComponentName === MCA) {
        nodeAddedIcon = ICONS.TSEICONHISTORY
    }

    const renderTaskCreated = (task) => {
        const taskDate = task?.updated_at + "+00:00";
        const isWorkSpaceOrDuplicate = task?.metadata?.from === WORKSPACE || task?.metadata?.from === DUPLICATEPROJECT;
        const isUserDisplay = isWorkSpaceOrDuplicate || taskComponentName === AGGREGATOR[1];
        const isTaskCopied = task?.metadata?.from === COPY_PASTE_NODE ? t("TaskHistory.TaskCopied") : t("TaskHistory.TaskCreated");
        const isTaskInclude = isWorkSpaceOrDuplicate ? t("TaskHistory.TaskInclude") : isTaskCopied;
        const renderAggregatorMessage = isWorkSpaceOrDuplicate ? t("TaskHistory.AggregatorInclude") : t("TaskHistory.GatorTaskCreated");
        return (   
            <div className={styling. TaskHistorySectionStyle}>
                <HvTypography className={styling.TaskHistoryToolStyle} variant="vizTextDisabled">
                    <img alt="" src={nodeAddedIcon} />
                </HvTypography>
                {
                    !isUserDisplay && renderUserName(task)
                }
                <HvTypography className={isUserDisplay ? styling.timeStyleNoUser : styling.timeStyle} variant="vizTextDisabled">
                    <HvTimeAgo className={`${styling.timeStamp} ${isUserDisplay && styling.timeNoUser}`} timestamp={new Date(taskDate).getTime()} />
                </HvTypography>
                <HvDialogContent className={isUserDisplay ? styling. TaskHistoryTaskNameNoUser : styling. TaskHistoryTaskName}>
                    <HvTypography className={styling.taskCreated}>
                        {taskComponentName !== AGGREGATOR[1] ? isTaskInclude : renderAggregatorMessage}
                    </HvTypography>
                    { task?.metadata?.from === COPY_PASTE_NODE && 
                        <HvTypography className={styling.taskAttempt}>
                            {task?.metadata?.copied_from_node}
                        </HvTypography> 
                    }
                </HvDialogContent>
            </div>
        );
    };

    const renderSaveDraft = (task) => {
        return (
            <div className={styling. TaskHistorySectionStyle}>
                <HvTypography className={styling.TaskHistoryToolStyle} variant="vizTextDisabled">
                    {taskComponentName !== AGGREGATOR[1] ? <Save /> : <Edit />}
                </HvTypography>
                { renderUserName(task) }
                { renderTaskDate(task) }
                <HvDialogContent className={styling. TaskHistoryTaskName}>
                    <HvTypography className={styling.taskCreated}>
                        {taskComponentName !== AGGREGATOR[1] ? t("TaskHistory.SavedNewDraft") : t("TaskHistory.AGGSaveDraft")}
                    </HvTypography>
                    {
                        taskComponentName !== MCA &&
                        taskComponentName !== AGGREGATOR[1] &&
                        <HvTypography className={styling.taskAttempt}>
                            {t("TaskHistory.Attempt")} {task?.attempt_number}
                        </HvTypography>
                    }
                </HvDialogContent>
            </div>
        );
    };

    const renderDiscardDraft = (task) => {
        return (
            <div className={styling.TaskHistorySectionStyle}>
                <HvTypography className={styling.TaskHistoryToolStyle} variant="vizTextDisabled">
                    <img alt="" className={styling.deleteIcon} src={ICONS.DELETEFILE} />
                </HvTypography>
                { renderUserName(task) }
                { renderTaskDate(task) }
                <HvDialogContent className={styling. TaskHistoryTaskName}>
                    <HvTypography className={styling.taskCreated}>
                        {t("TaskHistory.DiscardedDraft")}
                    </HvTypography>
                    <HvTypography className={styling.taskAttempt}>
                        {t("TaskHistory.Attempt")} {task?.attempt_number}
                    </HvTypography>
                </HvDialogContent>
            </div>
        );
    };

    const renderResetTask = (task) => {
        return (
            <div className={styling.sectionStyle}>
                <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                <img alt="Reset to defualt icon" src={ICONS.RESET_TO_DEFUALT} />
                </HvTypography>
                { renderUserName(task) }
                { renderTaskDate(task) }
                <HvDialogContent className={styling.taskName}>
                    <HvTypography className={styling.taskCreated}>
                        {t("TaskHistory.AggregatorReset")}
                    </HvTypography>
                </HvDialogContent>
            </div>
        );
    }

    const renderCalculated = (task) => {
        return (
            <div className={styling. TaskHistorySectionStyle}>
                <HvTypography className={styling.TaskHistoryToolStyle} variant="vizTextDisabled">
                    <Play />
                </HvTypography>
                { renderUserName(task) }
                { renderTaskDate(task) }
                <HvDialogContent className={styling. TaskHistoryTaskName}>
                    <HvTypography className={styling.taskCreated}>
                        {t("TaskHistory.Calculated")}
                    </HvTypography>
                    <HvTypography className={styling.taskAttempt}>
                        {t("TaskHistory.Attempt")} {task?.attempt_number}
                    </HvTypography>
                </HvDialogContent>
            </div>
        );
    };

    const renderNewCalculation = (task) => {
        return (
            <div className={styling. TaskHistorySectionStyle}>
                <HvTypography className={styling.TaskHistoryToolStyle} variant="vizTextDisabled">
                    <Add />
                </HvTypography>
                { renderUserName(task) }
                { renderTaskDate(task) }
                <HvDialogContent className={styling. TaskHistoryTaskName}>
                    <HvTypography className={styling.taskCreated}>
                        {t("TaskHistory.CreatedNewCalculation")}
                    </HvTypography>
                    <HvTypography className={styling.taskAttempt}>
                        {t("TaskHistory.Attempt")} {task?.attempt_number}
                    </HvTypography>
                </HvDialogContent>
            </div>
        );
    };

    const renderMarkCompleted = (task) => {
        return (
            <div className={styling. TaskHistorySectionStyle}>
                <HvTypography className={styling.TaskHistoryToolStyle} variant="vizTextDisabled">
                    <img alt="" src={ICONS.MARKICON} />
                </HvTypography>
                { renderUserName(task) }
                { renderTaskDate(task) }
                <HvDialogContent className={styling. TaskHistoryTaskName}>
                    <HvTypography className={styling.taskCreated}>
                        {t("TaskHistory.MarkedCompleted")}
                    </HvTypography>
                </HvDialogContent>
            </div>
        );
    };

        const renderNodeUpgrade = (task) => {
            return (
                <HvDialogContent className={styling.taskName}>
                    <HvTypography className={styling.taskCreated}>{TASK_AND_GATOR_UPGRADE?.[task?.action]}</HvTypography>
                    {
                        task.action !== TASK_AND_GATOR_UPGRADE_ACTIONS[1] && task.action !== TASK_AND_GATOR_UPGRADE_ACTIONS[3] ?
                            (<HvTag className={styling.tagStyle} label={task?.note} color={theme.colors.atmo2} />) :
                            (
                                <>
                                <HvTag disabled className={styling.upgradeTagStyle} label={task?.metadata?.from} color={theme.colors.atmo2} />
                                <Next className={styling.nextIcon} id='icon-next' size="xs" />
                                <HvTag className={styling.tagStyle} label={task?.metadata?.to} color={theme.colors.atmo2} />
                                </>
                            )
                    }
                </HvDialogContent>
            );
        }
    
        const renderGatorUpgrade = (task) => {
            return (
                <div className={styling.sectionStyle}>
                    <HvTypography className={styling.toolComputingStyle} variant="vizTextDisabled">
                        <img alt="" src={ICONS.UPGRADE} />
                    </HvTypography>
                    {renderUserName(task)}
                    {renderTaskDate(task)}
                    {renderNodeUpgrade(task)}
                </div>
            );
        }

    const renderRespectiveTasks = (task) => {
        const action = task?.action;
        return (
            <>
                {(action === TASK_CREATED || action === GATOR_CREATED) && renderTaskCreated(task)}
                {action === SAVE_DRAFT && renderSaveDraft(task)}
                {action === DISCARD_DRAFT && renderDiscardDraft(task)}
                {action === RESET && renderResetTask(task)}
                {action === CALCULATED && renderCalculated(task)}
                {action === NEW_CALCULATION && renderNewCalculation(task)}
                {action === MARK_COMPLETED && renderMarkCompleted(task)}
                {TASK_AND_GATOR_UPGRADE_ACTIONS.includes(action) && renderGatorUpgrade(task)}
            </>
        );
    };

    return (
        <>
            {taskResponse && <HvLoading className={styling.loader} />}
            {taskData?.length === 0 && !taskResponse &&
                <HvTypography className={styling.emptyHistory}>{t("Global.EmptyHistoryMsg")}</HvTypography>
            }
            {!taskResponse && taskInitialData > 0 &&
                <HvDialogContent indentContent className={styling.contentStyle}>
                    {taskData?.filter(task => taskLastSeen < task?.audit_id)?.map((task) => renderRespectiveTasks(task))}
                    {taskData?.filter(task => taskLastSeen < task?.audit_id).length > 0 && (
                        <img alt="" className={styling.lastSeenStyle} src={ICONS.LASTSEEN}></img>
                    )}
                    {taskData?.filter(task => taskLastSeen >= task?.audit_id)?.map((task) => renderRespectiveTasks(task))}
                </HvDialogContent>}
            {!taskResponse && taskInitialData === 0 &&
                <HvDialogContent indentContent className={styling.contentStyle}>
                    {taskData?.map((task) => renderRespectiveTasks(task))}
                </HvDialogContent>
            }
        </>
    );
};


export default React.memo(TaskHistoryView);
import React,{ useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { HvLoading, HvDialogContent, HvTypography, HvTag, theme } from "@hitachivantara/uikit-react-core";
import { styles } from './styles';
import { ICONS } from "@assets/icons/icons";
import { Add, Play, Save, Edit, Next } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery } from "@apollo/client";
import { TASK_CREATED, GATOR_CREATED, SAVE_DRAFT, DISCARD_DRAFT, CALCULATED, NEW_CALCULATION, MARK_COMPLETED, AGGREGATOR, WORKSPACE, DUPLICATEPROJECT, COPY_PASTE_NODE, MCA, RESET, TASK_AND_GATOR_UPGRADE_ACTIONS,TASK_AND_GATOR_UPGRADE,TASK_MODIFIED } from "@core/constants";
import { GET_LAST_AUDIT_SEEN, GET_LAST_AGG_AUDIT_SEEN } from "@core/services/dataService/workSpace/queries";
import { TASK_INSTANCE_HISTORY, AGG_INSTANCE_HISTORY } from "@core/services/dataService/workSpace/mutations";
import { setTaskData, setTaskInitialData, setTaskLastSeen } from "@components/HistoryDialog/store/projectHistorySlice";
import useHistoryDialog from "../useHistoryDialog";
import TimeAgo from "@components/timeAgo/TimeAgo";

const TaskHistoryView = (props) => {
    const styling = styles;
    const { t } = useTranslation();
    const dispatch = useDispatch();

    const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails); //Getting the selected node details
    const taskInstanceId = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails.id); //Getting the task instance id
    const currentWorkSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId); //Getting the current workspace id
    const aggInstanceId = selectedTaskNodeDetails?.data?.aggregator_instance_id; //Getting the aggregator instance id
    const isAggregator = selectedTaskNodeDetails?.type === AGGREGATOR[0]; //Checking if the selected node is an aggregator

    const {
        taskData,
        taskInitialData,
        taskLastSeen,
        taskComponentName
    } = useHistoryDialog(props);

    //NOTE : Moving the below code here, since we may discontinue the use of useHistoryDialog

    //UseEffect to cleanup when component unmounts.
    useEffect(() => {
        //Cleanup the task History store data to initial state, to clear any previous data.
        return() => {
            dispatch(setTaskData({}));
            dispatch(setTaskInitialData(""));
            dispatch(setTaskLastSeen(""));
        }
    }, [])

    // These are Mutations, since we are updating the task_instance_audit_seen table.
    const[taskHistory, { loading: taskLoading }] = useMutation(TASK_INSTANCE_HISTORY, {
        variables: { task_instance_id: taskInstanceId, workspace_id: currentWorkSpaceId },
        onCompleted: (res) => {
            dispatch(setTaskData(res?.fn_get_task_instance_audit));
        },
        fetchPolicy: 'network-only'
    });

    const [aggHistory, { loading: aggLoading }] = useMutation(AGG_INSTANCE_HISTORY, {
        variables: { aggregator_instance_id: aggInstanceId, workspace_id: currentWorkSpaceId },
        onCompleted: (res) => {
            dispatch(setTaskData(res?.fn_get_aggregator_instance_audit));
        },
        fetchPolicy: 'network-only'
    });

    const { loading: auditLoadingTask } = useQuery(GET_LAST_AUDIT_SEEN, {
        skip: isAggregator, //skip the query if the selected node is an aggregator
        variables: { taskInstanceId: taskInstanceId, workspaceId: currentWorkSpaceId },
        onCompleted: (res) => {
            dispatch(setTaskInitialData(res?.task_instance_audit_seen?.length));
            dispatch(setTaskLastSeen(res?.task_instance_audit_seen[0]?.last_audit_id_seen));
            taskHistory(); //calling the mutation after the lastSeen is updated
        },
        fetchPolicy: 'network-only' 
    });
    const { loading: auditLoadingAgg } = useQuery(GET_LAST_AGG_AUDIT_SEEN, { 
        skip: !isAggregator, //skip the query if the selected node is a task
        variables: { aggregator_instance_id: aggInstanceId, workspaceId: currentWorkSpaceId },
        onCompleted: (res) => {
            dispatch(setTaskInitialData(res?.aggregator_instance_audit_seen?.length));
            dispatch(setTaskLastSeen(res?.aggregator_instance_audit_seen[0]?.last_audit_id_seen));
            aggHistory(); //calling the mutation after the lastSeen is updated
        },
        fetchPolicy: 'network-only' 
    });

    //Display loader if any of the above queries are loading
    const loading = taskLoading || aggLoading || auditLoadingAgg || auditLoadingTask;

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
                <TimeAgo className={styling.timeStamp} timestamp={taskDate} id="time-date" />  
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
                <div className={ isUserDisplay && styling.taskHistoryContainerStyle}>
                <HvTypography className={styling.TaskHistoryToolStyle} variant="vizTextDisabled">
                    <img alt="" src={nodeAddedIcon} />
                </HvTypography>
                {
                   !isUserDisplay && renderUserName(task)
                }
                {
                   !isUserDisplay && renderTaskDate(task)
                }        
                <HvDialogContent className={ isUserDisplay ? styling.TaskHistoryTaskNameNoUser : styling.TaskHistoryTaskName}>
                    <HvTypography className={ isUserDisplay ? styling.newTaskCreated : styling.taskCreated }>
                        {taskComponentName !== AGGREGATOR[1] ? isTaskInclude : renderAggregatorMessage}
                    </HvTypography>
                    { task?.metadata?.from === COPY_PASTE_NODE && 
                        <HvTypography className={styling.taskAttempt}>
                            {task?.metadata?.copied_from_node}
                        </HvTypography> 
                    }
                </HvDialogContent>
                { isUserDisplay &&
                    <HvTypography className={ styling.timeStyleNoUser } variant="vizTextDisabled">
                        <TimeAgo className={styling.timeStamp} timestamp={taskDate} id="time-date" />
                    </HvTypography> 
                }
                 </div>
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

    const renderMetadataChanges = (task) => {
        const { additions, deletions } = task.metadata || {};
        const addedTaskNames = additions?.task_instance_name || [];
        const deletedTaskNames = deletions?.task_instance_name || [];
        const addedParams = additions?.params?.map(param => param.name || param) || [];
        const deletedParams = deletions?.params?.map(param => param.name || param) || [];

        return (
            <div className={styling.TaskHistorySectionStyle}>
                <HvTypography className={styling.TaskHistoryToolStyle} variant="vizTextDisabled">
                    <Play />
                </HvTypography>
                {renderUserName(task)}
                {renderTaskDate(task)}
                <HvDialogContent className={styling.editParameterStyle}>
                    {addedTaskNames.length > 0 && (
                        <div className={styling.taskNameorParamAlignment}>
                            <HvTypography className={styling.addParamorTaskStyle}>
                                {t("TaskHistory.AddedTasks")}
                            </HvTypography>
                            {addedTaskNames.map((task, index) => (
                                <HvTypography key={index+"-"+task} className={styling.taskAttempt}>
                                    {task}
                                </HvTypography>
                            ))}
                        </div>
                    )}
                    {addedParams.length > 0 && (
                        <div className={styling.taskNameorParamAlignment}>
                            <HvTypography className={styling.addParamorTaskStyle}>
                                {t("TaskHistory.AddedParameters")}
                            </HvTypography>
                            {addedParams.map((param, index) => (
                                <HvTypography key={index+"-"+param} className={styling.taskAttempt}>
                                    {param}
                                </HvTypography>
                            ))}
                        </div>
                    )}
                    {deletedTaskNames.length > 0 && (
                        <div className={styling.taskNameorParamAlignment}>
                            <HvTypography className={styling.addParamorTaskStyle}>
                                {t("TaskHistory.DeletedTasks")}
                            </HvTypography>
                            {deletedTaskNames.map((task, index) => (
                                <HvTypography key={index+"-"+task} className={styling.taskAttempt}>
                                    {task}
                                </HvTypography>
                            ))}
                        </div>
                    )}
                    {deletedParams.length > 0 && (
                        <div className={styling.taskNameorParamAlignment}>
                            <HvTypography className={styling.addParamorTaskStyle}>
                                {t("TaskHistory.DeletedParameters")}
                            </HvTypography>
                            {deletedParams.map((param, index) => (
                                <HvTypography key={index+"-"+param} className={styling.taskAttempt}>
                                    {param}
                                </HvTypography>
                            ))}
                        </div>
                    )}
                </HvDialogContent>
            </div>
        );
    };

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
                {action === TASK_MODIFIED && renderMetadataChanges(task)}
                {TASK_AND_GATOR_UPGRADE_ACTIONS.includes(action) && renderGatorUpgrade(task)}
            </>
        );
    };

    return (
        <>
            {loading && <HvLoading className={styling.loader} />}
            {taskData?.length === 0 && !loading &&
                <HvTypography className={styling.emptyHistory}>{t("Global.EmptyHistoryMsg")}</HvTypography>
            }
            {!loading && taskInitialData > 0 &&
                <HvDialogContent indentContent className={styling.contentStyle}>
                    {taskData?.filter(task => taskLastSeen < task?.audit_id)?.map((task) => renderRespectiveTasks(task))}
                    {taskData?.filter(task => taskLastSeen < task?.audit_id).length > 0 && (
                        <img alt="" className={styling.lastSeenStyle} src={ICONS.LASTSEEN}></img>
                    )}
                    {taskData?.filter(task => taskLastSeen >= task?.audit_id)?.map((task) => renderRespectiveTasks(task))}
                </HvDialogContent>}
            {!loading && taskInitialData === 0 &&
                <HvDialogContent indentContent className={styling.contentStyle}>
                    {taskData?.map((task) => renderRespectiveTasks(task))}
                </HvDialogContent>
            }
        </>
    );
};


export default React.memo(TaskHistoryView);
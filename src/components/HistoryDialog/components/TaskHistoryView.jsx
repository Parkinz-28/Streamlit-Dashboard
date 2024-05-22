import React from "react";
import {
    HvLoading, HvDialogContent, HvTypography
} from "@hitachivantara/uikit-react-core";
import { HvTimeAgo } from '@hitachivantara/uikit-react-lab';
import { makeStyles } from "@mui/styles";
import { ICONS } from "@assets/icons/icons";
import { Add, Play, Save, CompletedStep, Edit } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { TASK_CREATED, SAVE_DRAFT, DISCARD_DRAFT, CALCULATED, NEW_CALCULATION, MARK_COMPLETED, AGGREGATOR, WORKSPACE, DUPLICATEPROJECT, COPY_PASTE_NODE } from "@core/constants";

const useStyles = makeStyles((theme) => ({
    dialogPopUp: {
        overflow: "hidden",
        "& .HvDialog-paper": {
            width: "500px",
            height: "80%"
        }
    },
    dialogTitle: {
        paddingTop: "20px",
        marginBottom: "20px",
        borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
    },
    timeStyle: {
        margin: "-32px 0px 4px 350px",
        display: "flex"
    },
    toolStyle: {
        display: "flex"
    },
    sectionStyle: {
        margin: "10px 0px 20px 0px"
    },
    lastSeenStyle: {
        margin: "0px 0px 10px 0px"
    },
    borderStyle: {
        display: "flex",
        flexDirection: "row",
        borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
    },
    loader: {
        width: 500,
        height: 395,
    },
    toolIconStyle: {
        margin: "-32px 0px 20px 44px",
    },
    timeStamp: {
        fontSize: "10px",
        color: theme.hv.palette.atmosphere.atmo5
    },
    deleteIcon: {
        margin: "10px 0px 7px 10px"
    },
    taskCreated: {
        margin: "0px 5px 0px 24px"
    },
    taskName: {
        display: "flex",
        flexWrap: "wrap",
        margin: "-6px 0px -15px 0px"
    },
    taskAttempt: {
        padding: "1px 4px 1px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
    },
    emptyHistory:{
        padding: "4px 20px 0px 20px",
        lineHeight: "21px"
    }
}));

const TaskHistoryView = (props) => {
    const styling = useStyles();
    const { t } = useTranslation();
    return (
        <>
            {props?.taskResponse  &&
                <HvLoading className={styling.loader} />
            }
            {props?.taskData?.length === 0 && !props?.taskResponse  && 
             <HvTypography className={styling.emptyHistory}>{t("EmptyHistoryMsg")}</HvTypography>
            }
            {!props?.taskResponse  &&  props?.taskInitialData > 0 &&
                <HvDialogContent>
                    {props?.taskData?.filter(task => props?.taskLastSeen < task?.audit_id)?.map((task) => {
                        const taskDate = task?.updated_at + "+00:00";
                        return (
                            <>
                                {task?.action === TASK_CREATED &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <img alt="" src={props?.taskComponentName !== AGGREGATOR[1] ? ICONS.COMPUTINGTASK : ICONS.AGGNODE} />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {
                                                    props?.taskComponentName !== AGGREGATOR[1] ? 
                                                    task?.metadata?.from === WORKSPACE || task?.metadata?.from === DUPLICATEPROJECT ? 
                                                    t("TaskInclude") : 
                                                    task?.metadata?.from === COPY_PASTE_NODE ? t("TaskCopied") : 
                                                    t("TaskCreated") : 
                                                    t("GatorTaskCreated")
                                                }
                                            </HvTypography>
                                            { task?.metadata?.from === COPY_PASTE_NODE && 
                                                <HvTypography className={styling.taskAttempt}>
                                                    {task?.metadata?.copied_from_node}
                                                </HvTypography> 
                                            }
                                        </HvDialogContent>
                                    </div>
                                }
                                {task?.action === SAVE_DRAFT &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            {props?.taskComponentName !== AGGREGATOR[1] ? <Save /> : <Edit/>}
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {props?.taskComponentName !== AGGREGATOR[1] ? t("SavedNewDraft") : t("AGGSaveDraft")}
                                            </HvTypography>
                                                {props?.taskComponentName !== t("Mca") && props?.taskComponentName !== AGGREGATOR[1] && <HvTypography className={styling.taskAttempt}>
                                                {t("Attempt")} {task?.attempt_number}
                                            </HvTypography>}
                                        </HvDialogContent>
                                    </div>
                                }
                                {task?.action === DISCARD_DRAFT &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <img alt="" className={styling.deleteIcon} src={ICONS.DELETEFILE} />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {t("DiscardedDraft")}
                                            </HvTypography>
                                            <HvTypography className={styling.taskAttempt}>
                                                {t("Attempt")} {task?.attempt_number}
                                            </HvTypography>
                                        </HvDialogContent>
                                    </div>
                                }
                                {task?.action === CALCULATED &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <Play />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {t("Calculated")}
                                            </HvTypography>
                                            <HvTypography className={styling.taskAttempt}>
                                                {t("Attempt")} {task?.attempt_number}
                                            </HvTypography>
                                        </HvDialogContent>
                                    </div>
                                }
                                {task?.action === NEW_CALCULATION &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <Add />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {t("CreatedNewCalculation")}
                                            </HvTypography>
                                            <HvTypography className={styling.taskAttempt}>
                                                {t("Attempt")} {task?.attempt_number}
                                            </HvTypography>
                                        </HvDialogContent>
                                    </div>
                                }
                                {task?.action === MARK_COMPLETED &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <CompletedStep />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {t("MarkedCompleted")}
                                            </HvTypography>
                                        </HvDialogContent>
                                    </div>
                                }
                            </>
                        )
                    })}
                    {props?.taskData?.filter(task => props?.taskLastSeen < task?.audit_id).length > 0 && (
                        <>
                            <img alt="" className={styling.lastSeenStyle} src={ICONS.LASTSEEN}></img>
                        </>
                    )}
                    {props?.taskData?.filter(task => props?.taskLastSeen >= task?.audit_id)?.map((task) => {
                        const taskDate = task?.updated_at + "+00:00";
                        return (
                            <>
                                {task?.action === TASK_CREATED &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <img alt="" src={props?.taskComponentName !== AGGREGATOR[1] ? ICONS.COMPUTINGTASK : ICONS.AGGNODE} />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {
                                                    props?.taskComponentName !== AGGREGATOR[1] ? 
                                                    task?.metadata?.from === WORKSPACE || task?.metadata?.from === DUPLICATEPROJECT ? 
                                                    t("TaskInclude") : 
                                                    task?.metadata?.from === COPY_PASTE_NODE ? t("TaskCopied") : 
                                                    t("TaskCreated") : 
                                                    t("GatorTaskCreated")
                                                }
                                            </HvTypography>
                                            { task?.metadata?.from === COPY_PASTE_NODE && 
                                                <HvTypography className={styling.taskAttempt}>
                                                    {task?.metadata?.copied_from_node}
                                                </HvTypography> 
                                            }
                                        </HvDialogContent>
                                    </div>
                                }
                                {task?.action === SAVE_DRAFT &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            {props?.taskComponentName !== AGGREGATOR[1] ? <Save /> : <Edit/>}
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                { props?.taskComponentName !== AGGREGATOR[1] ? t("SavedNewDraft") : t("AGGSaveDraft")}
                                            </HvTypography>
                                            {props?.taskComponentName !== t("Mca") && props?.taskComponentName !== AGGREGATOR[1] && <HvTypography className={styling.taskAttempt}>
                                                {t("Attempt")} {task?.attempt_number}
                                            </HvTypography>}
                                        </HvDialogContent>
                                    </div>
                                }
                                {task?.action === DISCARD_DRAFT &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <img alt="" className={styling.deleteIcon} src={ICONS.DELETEFILE} />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {t("DiscardedDraft")}
                                            </HvTypography>
                                            <HvTypography className={styling.taskAttempt}>
                                                {t("Attempt")} {task?.attempt_number}
                                            </HvTypography>
                                        </HvDialogContent>
                                    </div>
                                }
                                {task?.action === CALCULATED &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <Play />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {t("Calculated")}
                                            </HvTypography>
                                            <HvTypography className={styling.taskAttempt}>
                                                {t("Attempt")} {task?.attempt_number}
                                            </HvTypography>
                                        </HvDialogContent>
                                    </div>
                                }
                                {task?.action === NEW_CALCULATION &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <Add />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {t("CreatedNewCalculation")}
                                            </HvTypography>
                                            <HvTypography className={styling.taskAttempt}>
                                                {t("Attempt")} {task?.attempt_number}
                                            </HvTypography>
                                        </HvDialogContent>
                                    </div>
                                }
                                {task?.action === MARK_COMPLETED &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <CompletedStep />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {t("MarkedCompleted")}
                                            </HvTypography>
                                        </HvDialogContent>
                                    </div>
                                }
                            </>
                        )
                    })}
                </HvDialogContent>}
            {!props?.taskResponse  && props?.taskInitialData === 0 && 
                <HvDialogContent>
                    {props?.taskData?.map((task) => {
                        const taskDate = task?.updated_at + "+00:00";
                        return (
                            <>
                                {task?.action === TASK_CREATED &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <img alt="" src={props?.taskComponentName !== AGGREGATOR[1] ? ICONS.COMPUTINGTASK : ICONS.AGGNODE} />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {
                                                    props?.taskComponentName !== AGGREGATOR[1] ? 
                                                    task?.metadata?.from === WORKSPACE || task?.metadata?.from === DUPLICATEPROJECT ? 
                                                    t("TaskInclude") : 
                                                    task?.metadata?.from === COPY_PASTE_NODE ? t("TaskCopied") : 
                                                    t("TaskCreated") : 
                                                    t("GatorTaskCreated")
                                                }
                                            </HvTypography>
                                            { task?.metadata?.from === COPY_PASTE_NODE && 
                                                <HvTypography className={styling.taskAttempt}>
                                                    {task?.metadata?.copied_from_node}
                                                </HvTypography> 
                                            }
                                        </HvDialogContent>
                                    </div>
                                }
                                {task?.action === SAVE_DRAFT &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            {props?.taskComponentName !== AGGREGATOR[1] ? <Save /> : <Edit/>}
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                { props?.taskComponentName !== AGGREGATOR[1] ? t("SavedNewDraft") : t("AGGSaveDraft")}
                                            </HvTypography>
                                            {props?.taskComponentName !== t("Mca") && props?.taskComponentName !== AGGREGATOR[1] && <HvTypography className={styling.taskAttempt}>
                                                {t("Attempt")} {task?.attempt_number}
                                            </HvTypography>}
                                        </HvDialogContent>
                                    </div>
                                }
                                {task?.action === DISCARD_DRAFT &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <img alt="" className={styling.deleteIcon} src={ICONS.DELETEFILE} />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {t("DiscardedDraft")}
                                            </HvTypography>
                                            <HvTypography className={styling.taskAttempt}>
                                                {t("Attempt")} {task?.attempt_number}
                                            </HvTypography>
                                        </HvDialogContent>
                                    </div>
                                }
                                {task?.action === CALCULATED &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <Play />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {t("Calculated")}
                                            </HvTypography>
                                            <HvTypography className={styling.taskAttempt}>
                                                {t("Attempt")} {task?.attempt_number}
                                            </HvTypography>
                                        </HvDialogContent>
                                    </div>
                                }
                                {task?.action === NEW_CALCULATION &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <Add />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {t("CreatedNewCalculation")}
                                            </HvTypography>
                                            <HvTypography className={styling.taskAttempt}>
                                                {t("Attempt")} {task?.attempt_number}
                                            </HvTypography>
                                        </HvDialogContent>
                                    </div>
                                }
                                {task?.action === MARK_COMPLETED &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <CompletedStep />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {task.changed_by?.given_name}  {task.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {t("MarkedCompleted")}
                                            </HvTypography>
                                        </HvDialogContent>
                                    </div>
                                }
                            </>
                        )
                    })}
                </HvDialogContent>
            }
        </>
    );
};

export default TaskHistoryView;

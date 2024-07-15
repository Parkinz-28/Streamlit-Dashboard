import React from "react";
import {
    HvLoading, HvDialogContent, HvTypography
} from "@hitachivantara/uikit-react-core";
import { HvTimeAgo } from '@hitachivantara/uikit-react-lab';
import { makeStyles } from "@mui/styles";
import { ICONS } from "@assets/icons/icons";
import { Add, Play, Save, Edit } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { TASK_CREATED, GATOR_CREATED, SAVE_DRAFT, DISCARD_DRAFT, CALCULATED, NEW_CALCULATION, MARK_COMPLETED, AGGREGATOR, WORKSPACE, DUPLICATEPROJECT, COPY_PASTE_NODE, MCA } from "@core/constants";
import PropTypes from "prop-types";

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
        margin: "-36px 0px 4px 345px",
        display: "flex"
    },
    timeStyleNoUser: {
        margin: "-22px 0px 4px 345px",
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
        margin: "0 0 -15px 0px"
    },
    taskNameNoUser: {
        display: "flex",
        flexWrap: "wrap",
        margin: "-20px 0px -15px 0px"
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
                <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
            </HvTypography>
        );
    };

    let nodeAddedIcon = ICONS.COMPUTINGTASK
    if(props?.taskComponentName === AGGREGATOR[1]){
        nodeAddedIcon = ICONS.AGGICON
    }else if(props?.taskComponentName === MCA){
        nodeAddedIcon = ICONS.TSEICONHISTORY
    }

    const renderTaskCreated = (props, task) => {
        const taskDate = task?.updated_at + "+00:00";
        const isWorkSpaceOrDuplicate = task?.metadata?.from === WORKSPACE || task?.metadata?.from === DUPLICATEPROJECT;
        const isUserDisplay = isWorkSpaceOrDuplicate || props?.taskComponentName === AGGREGATOR[1];
        const isTaskCopied = task?.metadata?.from === COPY_PASTE_NODE ? t("TaskCopied") : t("TaskCreated");
        const isTaskInclude = isWorkSpaceOrDuplicate ? t("TaskInclude") : isTaskCopied;
        const renderAggregatorMessage = isWorkSpaceOrDuplicate ? t("AggregatorInclude") : t("GatorTaskCreated");
        return (   
            <div className={styling.sectionStyle}>
                <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                    <img alt="" src={nodeAddedIcon} />
                </HvTypography>
                {
                    !isUserDisplay && renderUserName(task)
                }
                <HvTypography className={isUserDisplay ? styling.timeStyleNoUser : styling.timeStyle} variant="vizTextDisabled">
                    <HvTimeAgo className={styling.timeStamp} timestamp={taskDate} />
                </HvTypography>
                <HvDialogContent className={isUserDisplay ? styling.taskNameNoUser : styling.taskName}>
                    <HvTypography className={styling.taskCreated}>
                        { props?.taskComponentName !== AGGREGATOR[1] ? isTaskInclude : renderAggregatorMessage }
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

    const renderSaveDraft = (props, task) => {
        return (
            <div className={styling.sectionStyle}>
                <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                    {props?.taskComponentName !== AGGREGATOR[1] ? <Save /> : <Edit/>}
                </HvTypography>
                { renderUserName(task) }
                { renderTaskDate(task) }
                <HvDialogContent className={styling.taskName}>
                    <HvTypography className={styling.taskCreated}>
                        { props?.taskComponentName !== AGGREGATOR[1] ? t("SavedNewDraft") : t("AGGSaveDraft")}
                    </HvTypography>
                    {
                        props?.taskComponentName !== MCA && 
                        props?.taskComponentName !== AGGREGATOR[1] && 
                        <HvTypography className={styling.taskAttempt}>
                            {t("Attempt")} {task?.attempt_number}
                        </HvTypography>
                    }
                </HvDialogContent>
            </div>
        );
    };

    const renderDiscardDraft = (task) => {
        return (
            <div className={styling.sectionStyle}>
                <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                    <img alt="" className={styling.deleteIcon} src={ICONS.DELETEFILE} />
                </HvTypography>
                { renderUserName(task) }
                { renderTaskDate(task) }
                <HvDialogContent className={styling.taskName}>
                    <HvTypography className={styling.taskCreated}>
                        {t("DiscardedDraft")}
                    </HvTypography>
                    <HvTypography className={styling.taskAttempt}>
                        {t("Attempt")} {task?.attempt_number}
                    </HvTypography>
                </HvDialogContent>
            </div>
        );
    };

    const renderCalculated = (task) => {
        return (
            <div className={styling.sectionStyle}>
                <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                    <Play />
                </HvTypography>
                { renderUserName(task) }
                { renderTaskDate(task) }
                <HvDialogContent className={styling.taskName}>
                    <HvTypography className={styling.taskCreated}>
                        {t("Calculated")}
                    </HvTypography>
                    <HvTypography className={styling.taskAttempt}>
                        {t("Attempt")} {task?.attempt_number}
                    </HvTypography>
                </HvDialogContent>
            </div>
        );
    };

    const renderNewCalculation = (task) => {
        return (
            <div className={styling.sectionStyle}>
                <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                    <Add />
                </HvTypography>
                { renderUserName(task) }
                { renderTaskDate(task) }
                <HvDialogContent className={styling.taskName}>
                    <HvTypography className={styling.taskCreated}>
                        {t("CreatedNewCalculation")}
                    </HvTypography>
                    <HvTypography className={styling.taskAttempt}>
                        {t("Attempt")} {task?.attempt_number}
                    </HvTypography>
                </HvDialogContent>
            </div>
        );
    };

    const renderMarkCompleted = (task) => {
        return (
            <div className={styling.sectionStyle}>
                <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                    <img alt="" src={ICONS.MARKICON} />
                </HvTypography>
                { renderUserName(task) }
                { renderTaskDate(task) }
                <HvDialogContent className={styling.taskName}>
                    <HvTypography className={styling.taskCreated}>
                        {t("MarkedCompleted")}
                    </HvTypography>
                </HvDialogContent>
            </div>
        );
    };

    const renderRespectiveTasks = (props, task) => {
        const action = task?.action;
        return (
            <>
                { (action === TASK_CREATED || action === GATOR_CREATED) && renderTaskCreated(props, task) }
                { action === SAVE_DRAFT && renderSaveDraft(props, task) }
                { action === DISCARD_DRAFT && renderDiscardDraft(task) }
                { action === CALCULATED && renderCalculated(task) }
                { action === NEW_CALCULATION && renderNewCalculation(task) }
                { action === MARK_COMPLETED && renderMarkCompleted(task) }
            </>
        );
    };

    return (
        <>
            { props?.taskResponse && <HvLoading className={styling.loader} /> }
            { props?.taskData?.length === 0 && !props?.taskResponse  && 
              <HvTypography className={styling.emptyHistory}>{t("EmptyHistoryMsg")}</HvTypography>
            }
            {!props?.taskResponse && props?.taskInitialData > 0 &&
                <HvDialogContent>
                    {props?.taskData?.filter(task => props?.taskLastSeen < task?.audit_id)?.map((task) => renderRespectiveTasks(props, task))}
                    {props?.taskData?.filter(task => props?.taskLastSeen < task?.audit_id).length > 0 && (
                        <img alt="" className={styling.lastSeenStyle} src={ICONS.LASTSEEN}></img>
                    )}
                    {props?.taskData?.filter(task => props?.taskLastSeen >= task?.audit_id)?.map((task) => renderRespectiveTasks(props, task))}
                </HvDialogContent>}
            {!props?.taskResponse && props?.taskInitialData === 0 && 
                <HvDialogContent>
                    {props?.taskData?.map((task) => renderRespectiveTasks(props, task))}
                </HvDialogContent>
            }
        </>
    );
};

TaskHistoryView.propTypes = {
    taskResponse: PropTypes.bool,
    taskData: PropTypes.object,
    taskLastSeen: PropTypes.number,
    taskInitialData: PropTypes.number,
    taskComponentName: PropTypes.string
  };

  export default React.memo(TaskHistoryView);
import React from "react";
import {
    HvLoading, HvDialogContent, HvTypography
} from "@hitachivantara/uikit-react-core";
import { HvTimeAgo } from '@hitachivantara/uikit-react-lab';
import { makeStyles } from "@mui/styles";
import { ICONS } from "@assets/icons/icons";
import { useTranslation } from "react-i18next";
import { WORKSPACE_CREATED, WORKSPACE_EDITED, WORKSPACE_PUBLISHED, COPYVERSION, DUPLICATEPROJECT, TEMPLATE, APPROVED } from "@core/constants";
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
        margin: "-36px 0px 0px 350px",
        display: "flex"
    },
    timeStyleNoUser: {
        margin: "-14px 0px 0px 350px",
        display: "flex"
    },
    toolStyle: {
        margin: "0px 0px 0px 10px",
        display: "flex"
    },
    toolStyleNoUser: {
        margin: "0px 0px 0px 10px",
        display: "flex",
        float: "left"
    },
    toolEditStyle: {
        margin: "0px 0px 0px 3px",
        display: "flex"
    },
    sectionStyle: {
        margin: "15px 0px -5px 0px"
    },
    createdStyle: {
        margin: "24px 0px -5px 0px"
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
    toolComputingStyle: {
        margin: "0px 0px 0px 4px",
        display: "flex"
    },
    toolIconEditStyle: {
        margin: "-32px 0px 22px 44px",
    },
    toolComputingIcon: {
        margin: "0px 0px 0px 10px",
        display: "flex"
    },
    timeStamp: {
        fontSize: "10px",
        color: theme.hv.palette.atmosphere.atmo5
    },
    deleteIcon: {
        margin: "10px 0px 7px 10px"
    },
    taskCreated: {
        margin: "0px 5px 0px 24px",
        display: "flex"
    },
    taskCreatedNoUser: {
        margin: "0px 5px 0px 0px",
        display: "flex"
    },
    taskName: {
        display: "flex",
        flexWrap: "wrap",
        margin: "2px 0px 0px 0px"
    },
    taskNameNoUser: {
        display: "flex",
        flexWrap: "wrap",
        margin: "-15px 0px 0px 0px"
    },
    taskAttempt: {
        padding: "1px 4px 1px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
    },
    copyVersion: {
        padding: "0px 5px 0px 5px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
    },
    noteContentStyle: {
        margin: "-15px 0px 0px 16px",
        display: "flex"
    },
    emptyHistory:{
        padding: "4px 20px 0px 20px",
        lineHeight: "21px"
    }
}));


const CanvasHistoryView = (props) => {
    const styling = useStyles();
    const { t } = useTranslation();

    const renderCanvasDate = (canvas) => {
        const canvasDate = canvas?.updated_at + "+00:00";
        const isDuplicateProject = canvas?.metadata?.from === DUPLICATEPROJECT;
        return (
            <HvTypography className={isDuplicateProject ? styling.timeStyleNoUser: styling.timeStyle} variant="vizTextDisabled">
                <HvTimeAgo className={styling.timeStamp} timestamp={canvasDate} />
            </HvTypography>
        );
    };
    const renderUserName = (canvas) => {
        return (
            <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                {canvas?.changed_by?.given_name}  {canvas?.changed_by?.family_name}
            </HvTypography>
        )
    }

    const renderWorkSpaceCreated = (canvas) => {
        const isDuplicateProject = canvas?.metadata?.from === DUPLICATEPROJECT;
        return (
            <div className={styling.createdStyle}>
                <HvTypography className={isDuplicateProject ? styling.toolStyleNoUser : styling.toolStyle} variant="vizTextDisabled">
                    <img alt="" src={ICONS.VERSIONFILE} />
                </HvTypography>
                { !isDuplicateProject && 
                    <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                        {canvas?.changed_by?.given_name}  {canvas?.changed_by?.family_name}
                    </HvTypography>
                }
                {renderCanvasDate(canvas)}
                { canvas?.metadata?.from === COPYVERSION ?
                    <HvDialogContent className={styling.taskName}>
                        <HvTypography className={styling.taskCreated}>
                            {t("CreatedVersionBasedOn")}
                        </HvTypography>
                        <HvTypography className={styling.copyVersion}>
                            {t("version")} {canvas?.metadata?.source}
                        </HvTypography>
                    </HvDialogContent> :
                    isDuplicateProject ?
                        <HvDialogContent className={styling.taskNameNoUser}>
                            <HvTypography className={styling.taskCreatedNoUser}>
                                {t("CanvasByProjectDuplication")}
                            </HvTypography>
                        </HvDialogContent> :
                        canvas?.metadata?.from === TEMPLATE ?
                            <HvDialogContent className={styling.taskName}>
                                <HvTypography className={styling.taskCreated}>
                                    {t("CreatedVersionBasedOn")}
                                </HvTypography>
                                <HvTypography className={styling.copyVersion}>
                                    {canvas?.metadata?.source}
                                </HvTypography>
                            </HvDialogContent> :
                            <HvDialogContent className={styling.taskName}>
                                <HvTypography className={styling.taskCreated}>
                                    {t("CreatedVersionFromBlankCanvas")}
                                </HvTypography>
                            </HvDialogContent>
                }
                {canvas?.note !== "" && canvas?.note !== null &&
                    <HvDialogContent className={styling.noteContentStyle}>
                        <HvTypography className={styling.taskCreated}>
                            {t("NoteLabel")}
                        </HvTypography>
                        <HvTypography className={styling.copyVersion}>
                            {canvas?.note}
                        </HvTypography>
                    </HvDialogContent>
                }
            </div>
        );
    };

    const renderWorkSpaceEdited = (canvas) => {
        return (
            <div className={styling.sectionStyle}>
                <HvTypography className={styling.toolComputingStyle} variant="vizTextDisabled">
                    <img alt="" src={ICONS.EDITCANVAS} />
                </HvTypography>
                {renderUserName(canvas)}
                {renderCanvasDate(canvas)}
                <HvDialogContent className={styling.taskName}>
                    <HvTypography className={styling.taskCreated}>
                        {t("EditedTheCanvas")}
                    </HvTypography>
                </HvDialogContent>
            </div>
        );
    };

    const renderWorkSpacePublished = (canvas) => {
        return (
            <div className={styling.sectionStyle}>
                <HvTypography className={styling.toolComputingStyle} variant="vizTextDisabled">
                    <img alt="" src={ICONS.COMPUTINGTASK} />
                </HvTypography>
                {renderUserName(canvas)}
                {renderCanvasDate(canvas)}
                {canvas?.metadata?.output_status === APPROVED ?
                    <HvDialogContent className={styling.taskName}>
                        <HvTypography className={styling.taskCreated}>
                            {t("PublishedVersionAsApproved")}
                        </HvTypography>
                    </HvDialogContent> :
                    <HvDialogContent className={styling.taskName}>
                        <HvTypography className={styling.taskCreated}>
                            {t("PublishedVersion")}
                        </HvTypography>
                    </HvDialogContent>
                }
            </div>
        );
    };

    const renderRespectiveTask = (canvas) => {
        return (
            <>
                {canvas?.action === WORKSPACE_CREATED && renderWorkSpaceCreated(canvas)}
                {canvas?.action === WORKSPACE_EDITED && renderWorkSpaceEdited(canvas)}
                {canvas?.action === WORKSPACE_PUBLISHED && renderWorkSpacePublished(canvas)}
            </>
        );
    };

    return (
        <>
            {props?.canvasResponse &&
                <HvLoading className={styling.loader} />
            }
            {props?.canvasData?.length === 0 && !props?.canvasResponse  && 
             <HvTypography className={styling.emptyHistory}>{t("EmptyHistoryMsg")}</HvTypography>
            }
            {!props?.canvasResponse && props?.canvasInitialData > 0 &&
                <HvDialogContent>
                    {props?.canvasData?.filter(canvas => props?.canvasLastSeen < canvas?.audit_id)?.map((canvas) => renderRespectiveTask(canvas))}
                    {props?.canvasData?.filter(canvas => props?.canvasLastSeen < canvas?.audit_id).length > 0 && (
                        <>
                            <img alt="" src={ICONS.LASTSEEN}></img>
                        </>
                    )}
                    {props?.canvasData?.filter(canvas => props?.canvasLastSeen >= canvas?.audit_id)?.map((canvas) => renderRespectiveTask(canvas))}
                </HvDialogContent>}
            {!props?.canvasResponse && props?.canvasInitialData === 0 &&
                <HvDialogContent>
                    {props?.canvasData?.map((canvas) => renderRespectiveTask(canvas))}
                </HvDialogContent>
            }
        </>
    );
};

CanvasHistoryView.propTypes = {
    canvasData: PropTypes.object,
    canvasInitialData: PropTypes.number,
    canvasLastSeen: PropTypes.number,
    canvasResponse: PropTypes.bool
  };

export default CanvasHistoryView;

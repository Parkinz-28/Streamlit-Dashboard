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
    toolStyle: {
        margin: "0px 0px 0px 10px",
        display: "flex"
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
        margin: "-24px 0px 20px 44px",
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
    taskName: {
        display: "flex",
        flexWrap: "wrap",
        margin: "2px 0px 0px 0px"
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
                    {props?.canvasData?.filter(canvas => props?.canvasLastSeen < canvas?.audit_id)?.map((canvas) => {
                        const canvasDate = canvas?.updated_at + "+00:00";
                        return (
                            <>
                                {canvas?.action === WORKSPACE_CREATED &&
                                    <div className={styling.createdStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <img alt="" src={ICONS.VERSIONFILE} />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {canvas?.changed_by?.given_name}  {canvas?.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={canvasDate} />
                                        </HvTypography>
                                        {canvas?.metadata?.from === COPYVERSION ?
                                            <HvDialogContent className={styling.taskName}>
                                                <HvTypography className={styling.taskCreated}>
                                                    {t("CreatedVersionBasedOn")}
                                                </HvTypography>
                                                <HvTypography className={styling.copyVersion}>
                                                    {t("version")} {canvas?.metadata?.source}
                                                </HvTypography>
                                            </HvDialogContent> :
                                            canvas?.metadata?.from === DUPLICATEPROJECT ?
                                                <HvDialogContent className={styling.taskName}>
                                                    <HvTypography className={styling.taskCreated}>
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
                                }
                                {canvas?.action === WORKSPACE_EDITED &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolComputingStyle} variant="vizTextDisabled">
                                            <img alt="" src={ICONS.EDITCANVAS} />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconEditStyle} variant="vizTextDisabled">
                                            {canvas?.changed_by?.given_name}  {canvas?.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={canvasDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {t("EditedTheCanvas")}
                                            </HvTypography>
                                        </HvDialogContent>
                                    </div>
                                }
                                {canvas?.action === WORKSPACE_PUBLISHED &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolComputingStyle} variant="vizTextDisabled">
                                            <img alt="" src={ICONS.COMPUTINGTASK} />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconEditStyle} variant="vizTextDisabled">
                                            {canvas.changed_by?.given_name}  {canvas.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={canvasDate} />
                                        </HvTypography>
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
                                }
                            </>
                        )
                    })}
                    {props?.canvasData?.filter(canvas => props?.canvasLastSeen < canvas?.audit_id).length > 0 && (
                        <>
                            <img alt="" src={ICONS.LASTSEEN}></img>
                        </>
                    )}
                    {props?.canvasData?.filter(canvas => props?.canvasLastSeen >= canvas?.audit_id)?.map((canvas) => {
                        const canvasDate = canvas?.updated_at + "+00:00";
                        return (
                            <>
                                {canvas?.action === WORKSPACE_CREATED &&
                                    <div className={styling.createdStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <img alt="" src={ICONS.VERSIONFILE} />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {canvas?.changed_by?.given_name}  {canvas?.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={canvasDate} />
                                        </HvTypography>
                                        {canvas?.metadata?.from === COPYVERSION ?
                                            <HvDialogContent className={styling.taskName}>
                                                <HvTypography className={styling.taskCreated}>
                                                    {t("CreatedVersionBasedOn")}
                                                </HvTypography>
                                                <HvTypography className={styling.copyVersion}>
                                                    {t("version")} {canvas?.metadata?.source}
                                                </HvTypography>
                                            </HvDialogContent> :
                                            canvas?.metadata?.from === DUPLICATEPROJECT ?
                                                <HvDialogContent className={styling.taskName}>
                                                    <HvTypography className={styling.taskCreated}>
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
                                }
                                {canvas?.action === WORKSPACE_EDITED &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolComputingStyle} variant="vizTextDisabled">
                                            <img alt="" src={ICONS.EDITCANVAS} />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconEditStyle} variant="vizTextDisabled">
                                            {canvas?.changed_by?.given_name}  {canvas?.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={canvasDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {t("EditedTheCanvas")}
                                            </HvTypography>
                                        </HvDialogContent>
                                    </div>
                                }
                                {canvas?.action === WORKSPACE_PUBLISHED &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolComputingStyle} variant="vizTextDisabled">
                                            <img alt="" src={ICONS.COMPUTINGTASK} />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconEditStyle} variant="vizTextDisabled">
                                            {canvas.changed_by?.given_name}  {canvas.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={canvasDate} />
                                        </HvTypography>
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
                                }
                            </>
                        )
                    })}
                </HvDialogContent>}
            {!props?.canvasResponse && props?.canvasInitialData === 0 &&
                <HvDialogContent>
                    {props?.canvasData?.map((canvas) => {
                        const canvasDate = canvas?.updated_at + "+00:00";
                        return (
                            <>
                                {canvas?.action === WORKSPACE_CREATED &&
                                    <div className={styling.createdStyle}>
                                        <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                            <img alt="" src={ICONS.VERSIONFILE} />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                            {canvas?.changed_by?.given_name}  {canvas?.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={canvasDate} />
                                        </HvTypography>
                                        {canvas?.metadata?.from === COPYVERSION ?
                                            <HvDialogContent className={styling.taskName}>
                                                <HvTypography className={styling.taskCreated}>
                                                    {t("CreatedVersionBasedOn")}
                                                </HvTypography>
                                                <HvTypography className={styling.copyVersion}>
                                                    {t("version")} {canvas?.metadata?.source}
                                                </HvTypography>
                                            </HvDialogContent> :
                                            canvas?.metadata?.from === DUPLICATEPROJECT ?
                                                <HvDialogContent className={styling.taskName}>
                                                    <HvTypography className={styling.taskCreated}>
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
                                }
                                {canvas?.action === WORKSPACE_EDITED &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolComputingStyle} variant="vizTextDisabled">
                                            <img alt="" src={ICONS.EDITCANVAS} />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconEditStyle} variant="vizTextDisabled">
                                            {canvas?.changed_by?.given_name}  {canvas?.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={canvasDate} />
                                        </HvTypography>
                                        <HvDialogContent className={styling.taskName}>
                                            <HvTypography className={styling.taskCreated}>
                                                {t("EditedTheCanvas")}
                                            </HvTypography>
                                        </HvDialogContent>
                                    </div>
                                }
                                {canvas?.action === WORKSPACE_PUBLISHED &&
                                    <div className={styling.sectionStyle}>
                                        <HvTypography className={styling.toolComputingStyle} variant="vizTextDisabled">
                                            <img alt="" src={ICONS.COMPUTINGTASK} />
                                        </HvTypography>
                                        <HvTypography className={styling.toolIconEditStyle} variant="vizTextDisabled">
                                            {canvas.changed_by?.given_name}  {canvas.changed_by?.family_name}
                                        </HvTypography>
                                        <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                            <HvTimeAgo className={styling.timeStamp} timestamp={canvasDate} />
                                        </HvTypography>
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
                                }
                            </>
                        )
                    })}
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

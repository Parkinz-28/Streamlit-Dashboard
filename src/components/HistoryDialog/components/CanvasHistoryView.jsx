import React from "react";
import {
    HvLoading, HvDialogContent, HvTypography, HvTimeAgo,
    HvTag,
    theme
} from "@hitachivantara/uikit-react-core";
import { styles } from './styles';
import { ICONS } from "@assets/icons/icons";
import { useTranslation } from "react-i18next";
import { 
    WORKSPACE_CREATED, 
    WORKSPACE_EDITED, 
    WORKSPACE_PUBLISHED, 
    COPYVERSION, 
    DUPLICATEPROJECT, 
    TEMPLATE, 
    APPROVED, 
    TASK_AND_GATOR_UPGRADE_ACTIONS,
    TASK_AND_GATOR_UPGRADE 
} from "@core/constants";
import useHistoryDialog from "../useHistoryDialog";



const CanvasHistoryView = (props) => {
    const styling = styles;
    const { t } = useTranslation();
    const {
        canvasData,
        canvasResponse, 
        canvasInitialData, 
        canvasLastSeen
    } = useHistoryDialog(props);
 
    const renderCanvasDate = (canvas,id) => {
        const canvasDate = canvas?.updated_at + "+00:00";
        const isDuplicateProject = canvas?.metadata?.from === DUPLICATEPROJECT;
        return (
            <HvTypography className={isDuplicateProject ? styling.timeStyleNoUser: styling.timeStyle} variant="vizTextDisabled">
                <HvTimeAgo className={styling.timeStamp} timestamp={new Date(canvasDate).getTime()} id={id} />
            </HvTypography>
        );
    };
    const renderUserName = (canvas,id) => {
        return (
            <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled" id={id}>
                {canvas?.changed_by?.given_name}  {canvas?.changed_by?.family_name}
            </HvTypography>
        )
    }

    const isTemplate = (canvas) => {
        return canvas?.metadata?.from === TEMPLATE ?
        (<HvDialogContent className={styling.taskName}>
            <HvTypography className={styling.taskCreated}>
                {t("CanvaHistory.CreatedVersionBasedOn")}
            </HvTypography>
            <HvTag className={styling.tagStyle} label={`${t("Global.version")} ${canvas?.metadata?.source}`} color={theme.colors.atmo2} />
        </HvDialogContent>) :
        (<HvDialogContent className={styling.taskName}>
            <HvTypography className={styling.taskCreated}>
                {t("CanvaHistory.CreatedVersionFromBlankCanvas")}
            </HvTypography>
        </HvDialogContent>);
    };

    const duplicateProject = (canvas, isDuplicateProject) => {
        return isDuplicateProject ? 
        (<HvDialogContent className={styling.taskNameNoUser}>
            <HvTypography className={styling.taskCreatedNoUser}>
                {t("CanvaHistory.CanvasByProjectDuplication")}
            </HvTypography>
        </HvDialogContent>) :
        isTemplate(canvas);
    };

    const renderCanvasPublished = (canvas) => {
        return canvas?.metadata?.output_status === APPROVED ?
            <HvDialogContent className={styling.taskName}>
                <HvTypography className={styling.taskCreated}>
                    {t("CanvaHistory.PublishedVersionAsApproved")}
                </HvTypography>
            </HvDialogContent> :
            <HvDialogContent className={styling.taskName}>
                <HvTypography className={styling.taskCreated}>
                    {t("CanvaHistory.PublishedVersionAsPreliminary")}
                </HvTypography>
            </HvDialogContent> 
    }

    const renderWorkSpaceCreated = (canvas) => {
        const isDuplicateProject = canvas?.metadata?.from === DUPLICATEPROJECT;
        return (
            <div className={styling.createdStyle}>
                <HvTypography className={isDuplicateProject ? styling.toolStyleNoUser : styling.toolStyle} variant="vizTextDisabled">
                    <img alt="" src={ICONS.VERSIONFILE} />
                </HvTypography>
                { !isDuplicateProject &&                
                    renderUserName(canvas,"creator-name")
                }
                {renderCanvasDate(canvas ,"created-time")}
                { canvas?.metadata?.from === COPYVERSION ?
                    <HvDialogContent className={styling.taskName}>
                        <HvTypography className={styling.taskCreated}>
                            {t("CanvaHistory.CreatedVersionBasedOn")}
                        </HvTypography>
                        <HvTag className={styling.tagStyle} label={`${t("Global.version")} ${canvas?.metadata?.source}`} color={theme.colors.atmo2} />
                    </HvDialogContent> :
                    duplicateProject(canvas, isDuplicateProject)
                }
                {canvas?.note !== "" && canvas?.note !== null &&
                    <HvDialogContent className={styling.noteContentStyle}>
                        <HvTypography className={styling.taskCreated}>
                            {t("Global.NoteLabel")}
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
                {renderUserName(canvas,"editor-name")}
                {renderCanvasDate(canvas,"edited-time")}
                <HvDialogContent className={styling.taskName}>
                    <HvTypography className={styling.taskCreated}>
                        {t("CanvaHistory.EditedTheCanvas")}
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
                {renderUserName(canvas ,"creator-name")}
                {renderCanvasDate(canvas)}
                {renderCanvasPublished(canvas)}
            </div>
        );
    };

    const renderNodeUpgrade = (canvas) => {
        return (

            <HvDialogContent className={`${styling.nodesUpgradeContainer}`}>
                <HvTypography className={styling.taskCreated}>{TASK_AND_GATOR_UPGRADE?.[canvas?.action]}</HvTypography>
                <HvTag className={styling.tagStyle} label={canvas?.note} color={theme.colors.atmo2} />
            </HvDialogContent>

        );
    }

    const renderGatorUpgrade = (canvas) => {
        return (
            (canvas?.note !== "" && canvas?.note !== null && 
            <div className={styling.sectionStyle}>
                <HvTypography className={styling.toolComputingStyle} variant="vizTextDisabled">
                    <img alt="" src={ICONS.UPGRADE} />
                </HvTypography>
                {renderUserName(canvas ,"creator-name")}
                {renderCanvasDate(canvas)}
                {renderNodeUpgrade(canvas)}
            </div>)
        );
    }

    const renderRespectiveTask = (canvas) => {
        return (
            <>
                {canvas?.action === WORKSPACE_CREATED && renderWorkSpaceCreated(canvas)}
                {WORKSPACE_EDITED.includes(canvas?.action) && renderWorkSpaceEdited(canvas)}
                {canvas?.action === WORKSPACE_PUBLISHED && renderWorkSpacePublished(canvas)}
                {TASK_AND_GATOR_UPGRADE_ACTIONS.includes(canvas?.action) && renderGatorUpgrade(canvas)}
            </>
        );
    };

    return (
        <> 
            {(canvasResponse ||  !canvasData?.length)  &&
                <HvLoading className={styling.loader} />
            }
            {canvasData?.length === 0 && !canvasResponse  && 
             <HvTypography className={styling.emptyHistory}>{t("Global.EmptyHistoryMsg")}</HvTypography>
            }
            {!canvasResponse && canvasInitialData > 0 && canvasData?.length > 0 &&
                <HvDialogContent indentContent className={styling.contentStyle}>
                    {canvasData?.filter(canvas => canvasLastSeen < canvas?.audit_id)?.map((canvas) => renderRespectiveTask(canvas))}
                    {canvasData?.filter(canvas => canvasLastSeen < canvas?.audit_id).length > 0 && (
                        <img alt="" id="canvas-sinceLastActive"  src={ICONS.LASTSEEN}></img>
                    )}
                    {canvasData?.filter(canvas => canvasLastSeen >= canvas?.audit_id)?.map((canvas) => renderRespectiveTask(canvas))}
                </HvDialogContent>}
            {!canvasResponse && canvasInitialData === 0 &&
                <HvDialogContent indentContent className={styling.contentStyle}>
                    {canvasData?.map((canvas) => renderRespectiveTask(canvas))}
                </HvDialogContent>
            }
        </>
    );
};


  export default React.memo(CanvasHistoryView);

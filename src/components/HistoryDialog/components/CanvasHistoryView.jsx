import React from "react";
import {
    HvLoading, HvDialogContent, HvTypography,
    HvTag,
    theme,
    HvAccordion,
    HvListContainer,
    HvListItem
} from "@hitachivantara/uikit-react-core";
import { styles } from './styles';
import { Grid } from '@mui/material';
import { ICONS } from "@assets/icons/icons";
import { useTranslation } from "react-i18next";
import {
    WORKSPACE_CREATED,
    WORKSPACE_EDITED,
    WORKSPACE_PUBLISHED,
    WORKSPACE_UPGRADED,
    COPYVERSION,
    DUPLICATEPROJECT,
    TEMPLATE,
    MAX_ACCORDION_NAME_LENGTH,
    APPROVED,
} from "@core/constants";
import useHistoryDialog from "../useHistoryDialog";
import TimeAgo from "@components/timeAgo/TimeAgo";

const CanvasHistoryView = (props) => {
    const styling = styles;
    const { t } = useTranslation();
    const {
        canvasData,
        canvasResponse,
        canvasInitialData,
        canvasLastSeen
    } = useHistoryDialog(props);

    const renderCanvasDate = (canvas, id) => {
        const canvasDate = canvas?.updated_at + "+00:00";
        const isDuplicateProject = canvas?.metadata?.from === DUPLICATEPROJECT;
        return (
            <HvTypography className={isDuplicateProject ? styling.timeStyleNoUser : styling.timeStyle} variant="vizTextDisabled">
                <TimeAgo className={styling.timeStamp} timestamp={canvasDate} id={id} />
            </HvTypography>
        );
    };
    const renderUserName = (canvas, id) => {
        return (
            <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled" id={id}>
                {canvas?.changed_by?.given_name}  {canvas?.changed_by?.family_name}
            </HvTypography>
        );
    };

    const isTemplate = (canvas) => {
        return canvas?.metadata?.from === TEMPLATE ?
            (<HvDialogContent className={styling.taskName}>
                <HvTypography className={styling.taskCreated}>
                    {t("CanvasHistory.CreatedVersionBasedOn")}
                </HvTypography>
                <HvTag className={styling.tagStyle} label={`${t("Global.version")} ${canvas?.metadata?.source}`} color={theme.colors.atmo2} />
            </HvDialogContent>) :
            (<HvDialogContent className={styling.taskName}>
                <HvTypography className={styling.taskCreated}>
                    {t("CanvasHistory.CreatedVersionFromBlankCanvas")}
                </HvTypography>
            </HvDialogContent>);
    };

    const duplicateProject = (canvas, isDuplicateProject) => {
        return isDuplicateProject ?
            (<HvDialogContent className={styling.taskNameNoUser}>
                <HvTypography className={styling.taskCreatedNoUser}>
                    {t("CanvasHistory.CanvasByProjectDuplication")}
                </HvTypography>
            </HvDialogContent>) :
            isTemplate(canvas);
    };

    const renderCanvasPublished = (canvas) => {
        return canvas?.metadata?.output_status === APPROVED ?
            <HvDialogContent className={styling.taskName}>
                <HvTypography className={styling.taskCreated}>
                    {t("CanvasHistory.PublishedVersionAsApproved")}
                </HvTypography>
            </HvDialogContent> :
            <HvDialogContent className={styling.taskName}>
                <HvTypography className={styling.taskCreated}>
                    {t("CanvasHistory.PublishedVersionAsPreliminary")}
                </HvTypography>
            </HvDialogContent>
    };

    const renderWorkSpaceCreated = (canvas) => {
        const isDuplicateProject = canvas?.metadata?.from === DUPLICATEPROJECT;
        return (
            <div className={isDuplicateProject ? styling.taskHistoryContainerStyle : styling.createdStyle}>
                <HvTypography className={isDuplicateProject ? styling.toolStyleNoUser : styling.toolStyle} variant="vizTextDisabled">
                    <img alt="" src={ICONS.VERSIONFILE} />
                </HvTypography>
                {!isDuplicateProject &&
                    renderUserName(canvas, "creator-name")
                }
                { !isDuplicateProject && renderCanvasDate(canvas, "created-time")}
                {canvas?.metadata?.from === COPYVERSION ?
                    <HvDialogContent className={styling.taskName}>
                        <HvTypography className={styling.taskCreated}>
                            {t("CanvasHistory.CreatedVersionBasedOn")}
                        </HvTypography>
                        <HvTag className={styling.tagStyle} label={`${t("Global.version")} ${canvas?.metadata?.source}`} color={theme.colors.atmo2} />
                    </HvDialogContent> :
                    duplicateProject(canvas, isDuplicateProject)
                }
                { isDuplicateProject && renderCanvasDate(canvas, "created-time")}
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
                {renderUserName(canvas, "editor-name")}
                {renderCanvasDate(canvas, "edited-time")}
                <HvDialogContent className={styling.taskName}>
                    <HvTypography className={styling.taskCreated}>
                        {t("CanvasHistory.EditedTheCanvas")}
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
                {renderUserName(canvas, "creator-name")}
                {renderCanvasDate(canvas)}
                {renderCanvasPublished(canvas)}
            </div>
        );
    };

    const renderNodeUpgrade = (canvas) => {
        const { additions, deletions, task_upgrades, aggregator_upgrades } = canvas.metadata;
        if (!additions && !deletions && !task_upgrades && !aggregator_upgrades) {
            return null;
        }
        const taskUpgrades = task_upgrades || [];
        const aggregatorUpgrades = aggregator_upgrades || [];
        const addedAggregators = additions || [];
        const deletedAggregators = deletions || [];
       
        return (
            <HvDialogContent className={styling.nodesUpgradeContainer}>
                {Object.keys(addedAggregators).length > 0 &&
                    <div>
                        <HvTypography className={styling.worspace_upgraded}> {t("CanvasHistory.AddedAggregatorToCanvas")} </HvTypography>
                        {[...addedAggregators].map((aggregator) => (
                            <HvTypography key={aggregator.aggregatorTableVersion} className={styling.tagStyleAggregator}>
                                {`${aggregator.aggregatorTableName} v${aggregator.aggregatorTableVersion}`}
                            </HvTypography>
                        ))}
                    </div>
                }
                {Object.keys(deletedAggregators).length > 0 &&
                    <div>
                        <HvTypography className={styling.worspace_upgraded}> {t("CanvasHistory.DeletedAggregatorFromCanvas")} </HvTypography>
                        {[...deletedAggregators].map((aggregator) => (
                            <HvTypography key={aggregator.aggregatorTableVersion} className={styling.tagStyleAggregator}>
                                {`${aggregator.aggregatorTableName} v${aggregator.aggregatorTableVersion}`}
                            </HvTypography>
                        ))}
                    </div>
                }
                {Object.keys(aggregatorUpgrades).length > 0 &&
                    <div>
                        <HvTypography className={styling.worspace_upgraded}> {t("CanvasHistory.UpgradedAggregator")} </HvTypography>
                        {[...aggregatorUpgrades].map((aggregatorUpgrade) => (
                            <div key={aggregatorUpgrade.aggregatorTableName} className={styling.taskName}>
                                <HvTypography className={styling.tagStyleAggregator}>
                                    {aggregatorUpgrade.aggregatorTableName}
                                </HvTypography>
                                <HvTag className={styling.upgradeTagStyle} label={`v${aggregatorUpgrade.fromAggregatorTableVersion}`} color={theme.colors.atmo3} />
                                <img alt='' className={styling.nextStyle} src={ICONS.NEXT} />
                                <HvTag className={styling.tagStyle} label={`v${aggregatorUpgrade.toAggregatorTableVersion}`} color={theme.colors.atmo3} />
                            </div>
                        ))}
                    </div>
                }
                {Object.keys(taskUpgrades).length > 0 &&
                    <div>
                        <HvTypography className={styling.worspace_upgraded}>{t("CanvasHistory.Upgrade")}</HvTypography>
                        {Object.keys(taskUpgrades).map((taskName, index) => (
                            <HvAccordion key={taskName} className={`${styling.accordionStyles} ${index + 1 === Object.keys(taskUpgrades).length ? styling.accordionBottomNoMargin : styling.accordionBottomWithMargin}`} classes={{ root: styling.accordionRoot, label: styling.accordionLabel }} label={
                                <div className={styling.accordionLabel}>
                                    <HvTypography className={styling.numberCount}>
                                        {t("CanvasHistory.Instances", { instance: taskUpgrades[taskName].instances })}
                                    </HvTypography>
                                    <HvTag className={styling.tagStyle} label={`${taskUpgrades[taskName].toTaskVersion}`} color={theme.colors.atmo3} />
                                    <img alt='' className={styling.nextStyle} src={ICONS.NEXT} />
                                    <HvTag className={styling.upgradeTagStyle} label={`${taskUpgrades[taskName].fromTaskVersion}`} color={theme.colors.atmo3} />
                                    <HvTypography className={styling.tagStyleAggregator}>
                                        {t("CanvasHistory.UpgradedVersion", { name: taskName })}
                                    </HvTypography>
                                </div>
                            }>
                                <HvListContainer>
                                    <Grid container>
                                        {taskUpgrades[taskName].nodes.map((node) => (
                                            <Grid item xs={node.name.length > MAX_ACCORDION_NAME_LENGTH? 6 : 4} sm={node.name.length > MAX_ACCORDION_NAME_LENGTH ? 6 : 4} md={node.name.length > MAX_ACCORDION_NAME_LENGTH ? 6 : 4} key={node.name + "_" + node.taskInstanceId}>
                                                <HvListItem className={styling.listItemStyle}>
                                                    <HvTypography className={styling.typoStyleTask}>{node.name}</HvTypography>
                                                </HvListItem>
                                            </Grid>
                                        ))}
                                    </Grid>
                                </HvListContainer>
                            </HvAccordion>
                        ))}
                    </div>
                }
            </HvDialogContent>
        );
    }
    const renderGatorUpgrade = (canvas) => {
        return (
            <div className={styling.sectionStyle}>
                <HvTypography className={styling.toolComputingStyle} variant="vizTextDisabled">
                    <img alt="" src={ICONS.UPGRADE} />
                </HvTypography>
                {renderUserName(canvas, "creator-name")}
                {renderCanvasDate(canvas)}
                {renderNodeUpgrade(canvas)}
            </div>
        );
    };

    const renderRespectiveTask = (canvas) => {
        return (
            <>
                {canvas?.action === WORKSPACE_CREATED && renderWorkSpaceCreated(canvas)}
                {canvas?.action === WORKSPACE_PUBLISHED && renderWorkSpacePublished(canvas)}
                {canvas?.action === WORKSPACE_UPGRADED && renderGatorUpgrade(canvas)}
                {WORKSPACE_EDITED.includes(canvas?.action) && renderWorkSpaceEdited(canvas)}
            </>
        );
    };

    return (
        <>
            {(canvasResponse || !canvasData?.length) &&
                <div className={styling.loader}><HvLoading /></div>
            }
            {canvasData?.length === 0 && !canvasResponse &&
                <HvTypography className={styling.emptyHistory}>{t("Global.EmptyHistoryMsg")}</HvTypography>
            }
            {!canvasResponse && canvasInitialData > 0 && canvasData?.length > 0 &&
                <HvDialogContent indentContent className={styling.contentStyle}>
                    {canvasData?.filter(canvas => canvasLastSeen < canvas?.audit_id)?.map((canvas) => renderRespectiveTask(canvas))}
                    {canvasData?.filter(canvas => canvasLastSeen < canvas?.audit_id).length > 0 && (
                        <img alt="" id="canvas-sinceLastActive" className={styling.lastSeenStyle}src={ICONS.LASTSEEN}></img>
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

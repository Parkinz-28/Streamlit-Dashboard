import React from "react";
import {
    HvTypography, HvDialogContent,
    theme
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import PropTypes from "prop-types";
import { v4 as uuidv4 } from 'uuid';
import { css } from "@emotion/css";

const styles = {
    StageHistoryProjectNameStyle: css({
        margin: "0px 0px -18px 25px",
        display: "flex",
        flexWrap: "wrap",
        overflowY: 'unset'
    }),
    StageHistoryOldTitleStyle: css({
        textDecoration: "line-through",
        backgroundColor: theme.colors.atmo3,
        margin: "0px 5px 0px 5px",
        flex: "0 0 auto",
        padding: "2px 4px 2px 4px",
        color: theme.colors.secondary_60
    }),
    newTitleStyle: css({
        backgroundColor: theme.colors.atmo3,
        margin: "0px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
    }),
    StageHistoryResourceNameStyle: css({
        margin: "0px 0px -10px -20px",
        lineHeight: "21px" , 
    }),
    StageHistoryNextStyle: css({
        width: "9px"
    }),
    StageHistoryNoteContentStyle: css({
        margin: "0px 0px -18px 41px",
        display: "flex",
        overflowY: 'unset'
    }),
    noteCommenttStyle: css({
        margin: "0px 0px 0px 5px",
        backgroundColor: theme.colors.atmo3,
        padding: "0px 4px 2px 4px",
        overflow: "hidden",
        wordWrap: "break-word",
        lineHeight: "21px"
    }),
    publishedStudyStyle: css({
        margin: "0px 0px -15px 61px",
        display: "flex",
        flexWrap: "wrap",
        overflowY: 'unset'
    }),
    publishedDataStyle: css({
        margin: "-1px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
        backgroundColor: theme.colors.atmo3
    }),
    changedStage: css({
        margin: "0px 0px 5px 25px"
    }),
    projectNoteStyle: css({
        margin: "0px 0px -18px 0px" ,
        overflowY: 'unset'
    })
};

const StageHistoryView = (props) => {
    const styling = styles;
    const { t } = useTranslation();
    const { uid } = uuidv4();
    const stageNameConversion = (word) => {
        return word?.toLowerCase().replace(/\b[a-z]/g, (match) => match.toUpperCase())
    }

    return (
        <>
            {(props?.auditTracingData?.updated_values?.stage?.old !== null &&
                props?.auditTracingData?.updated_values?.stage?.old !== undefined &&
                props?.auditTracingData?.note !== "") &&
                <HvDialogContent className={styling.projectNoteStyle}  >
                    <HvDialogContent className={styling.StageHistoryProjectNameStyle}>
                        <HvTypography className={styling.StageHistoryResourceNameStyle}>
                            {t("Projects.StageChangeFromLabel")}
                        </HvTypography>
                        <HvTypography className={styling.StageHistoryOldTitleStyle}>
                            {stageNameConversion(props?.auditTracingData?.updated_values?.stage?.old)}
                        </HvTypography>
                        {<img alt='' className={styling.StageHistoryNextStyle} src={ICONS.NEXT} />}
                        <HvTypography className={styling.newTitleStyle}>
                            {stageNameConversion(props?.auditTracingData?.updated_values?.stage?.new)}
                        </HvTypography>
                    </HvDialogContent>
                    <HvDialogContent className={styling.StageHistoryNoteContentStyle}>
                        <HvTypography className={styling.StageHistoryResourceNameStyle}>
                            {t("Projects.Note")}
                        </HvTypography>
                        <HvTypography className={styling.noteCommenttStyle}>
                            {props?.auditTracingData?.note}
                        </HvTypography>
                    </HvDialogContent>
                </HvDialogContent>}
            {(props?.auditTracingData?.updated_values?.stage?.old !== null &&
                props?.auditTracingData?.updated_values?.stage?.old !== undefined &&
                props?.auditTracingData?.note === "") &&
                <HvDialogContent className={styling.projectNoteStyle}>
                    <HvDialogContent className={styling.StageHistoryProjectNameStyle}>
                        <HvTypography className={styling.StageHistoryResourceNameStyle}>
                            {t("Projects.StageChangeFromLabel")}
                        </HvTypography>
                        <HvTypography className={styling.StageHistoryOldTitleStyle}>
                            {stageNameConversion(props?.auditTracingData?.updated_values?.stage?.old)}
                        </HvTypography>
                        {<img alt='' className={styling.StageHistoryNextStyle} src={ICONS.NEXT} />}
                        <HvTypography className={styling.newTitleStyle}>
                            {stageNameConversion(props?.auditTracingData?.updated_values?.stage?.new)}
                        </HvTypography>
                    </HvDialogContent>
                </HvDialogContent>}
            {(props?.auditTracingData?.updated_values?.stage === undefined &&
                props?.auditTracingData?.note !== "" ) &&
                <HvDialogContent className={styling.projectNoteStyle}>
                    <HvTypography className={styling.changedStage}>
                        {t("Projects.StageChangeFromLabel")}
                    </HvTypography>
                    <HvDialogContent className={styling.StageHistoryNoteContentStyle}>
                        <HvTypography className={styling.StageHistoryResourceNameStyle}>
                            {t("Projects.Note")}
                        </HvTypography>
                        <HvTypography className={styling.noteCommenttStyle}>
                            {props?.auditTracingData?.note}
                        </HvTypography>
                    </HvDialogContent>
                </HvDialogContent>}
            {props?.auditTracingData?.updated_values?.CurrentPublished !== null && props?.auditTracingData?.updated_values?.CurrentPublished !== undefined &&
                <HvDialogContent className={styling.publishedStudyStyle}>
                    <HvTypography className={styling.StageHistoryResourceNameStyle}>
                        {t("Projects.PublishedStudiesLabel")}
                    </HvTypography>
                    {props?.auditTracingData?.updated_values?.CurrentPublished?.toReversed().map((publishedData) => {
                        return (
                            <HvTypography key={`publishedData_${uid}`} className={styling.publishedDataStyle}>
                                {publishedData?.study_name} {t("Global.v")}{publishedData?.version_num}
                            </HvTypography>
                        )
                    })}
                </HvDialogContent>}
        </>
    );
};

StageHistoryView.propTypes = {
    auditTracingData: PropTypes.object
};

export default React.memo(StageHistoryView);

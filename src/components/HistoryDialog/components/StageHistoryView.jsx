import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import PropTypes from "prop-types";
import { v4 as uuidv4 } from 'uuid';

const useStyles = makeStyles((theme) => ({
    projectNameStyle: {
        margin: "0px 0px -18px 25px",
        display: "flex",
        flexWrap: "wrap"
    },
    oldTitleStyle: {
        textDecoration: "line-through",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
        margin: "0px 5px 0px 5px",
        flex: "0 0 auto",
        padding: "2px 4px 2px 4px",
        color: `${theme.hv.palette.atmosphere.atmo5}`
    },
    newTitleStyle: {
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
        margin: "0px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
    },
    resourceNameStyle: {
        margin: "0px 0px -10px -20px",
        lineHeight: "21px"
    },
    nextStyle: {
        width: "9px"
    },
    noteContentStyle: {
        margin: "0px 0px -18px 41px",
        display: "flex"
    },
    noteCommenttStyle: {
        margin: "0px 0px 0px 5px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
        padding: "0px 4px 2px 4px",
        overflow: "hidden",
        wordWrap: "break-word",
        lineHeight: "21px"
    },
    publishedStudyStyle: {
        margin: "0px 0px -15px 61px",
        display: "flex",
        flexWrap: "wrap"
    },
    publishedDataStyle: {
        margin: "-1px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`
    },
    changedStage: {
        margin: "0px 0px 5px 25px"
    },
    projectNoteStyle: {
        margin: "0px 0px -18px 0px"
    }
}));

const StageHistoryView = (props) => {
    const styling = useStyles();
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
                <HvDialogContent className={styling.projectNoteStyle}>
                    <HvDialogContent className={styling.projectNameStyle}>
                        <HvTypography className={styling.resourceNameStyle}>
                            {t("StageChangeFromLabel")}
                        </HvTypography>
                        <HvTypography className={styling.oldTitleStyle}>
                            {stageNameConversion(props?.auditTracingData?.updated_values?.stage?.old)}
                        </HvTypography>
                        {<img alt='' className={styling.nextStyle} src={ICONS.NEXT} />}
                        <HvTypography className={styling.newTitleStyle}>
                            {stageNameConversion(props?.auditTracingData?.updated_values?.stage?.new)}
                        </HvTypography>
                    </HvDialogContent>
                    <HvDialogContent className={styling.noteContentStyle}>
                        <HvTypography className={styling.resourceNameStyle}>
                            {t("Note")}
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
                    <HvDialogContent className={styling.projectNameStyle}>
                        <HvTypography className={styling.resourceNameStyle}>
                            {t("StageChangeFromLabel")}
                        </HvTypography>
                        <HvTypography className={styling.oldTitleStyle}>
                            {stageNameConversion(props?.auditTracingData?.updated_values?.stage?.old)}
                        </HvTypography>
                        {<img alt='' className={styling.nextStyle} src={ICONS.NEXT} />}
                        <HvTypography className={styling.newTitleStyle}>
                            {stageNameConversion(props?.auditTracingData?.updated_values?.stage?.new)}
                        </HvTypography>
                    </HvDialogContent>
                </HvDialogContent>}
            {(props?.auditTracingData?.updated_values?.stage === undefined &&
                props?.auditTracingData?.note !== "" ) &&
                <HvDialogContent className={styling.projectNoteStyle}>
                    <HvTypography className={styling.changedStage}>
                        {t("StageChangeFromLabel")}
                    </HvTypography>
                    <HvDialogContent className={styling.noteContentStyle}>
                        <HvTypography className={styling.resourceNameStyle}>
                            {t("Note")}
                        </HvTypography>
                        <HvTypography className={styling.noteCommenttStyle}>
                            {props?.auditTracingData?.note}
                        </HvTypography>
                    </HvDialogContent>
                </HvDialogContent>}
            {props?.auditTracingData?.updated_values?.CurrentPublished !== null && props?.auditTracingData?.updated_values?.CurrentPublished !== undefined &&
                <HvDialogContent className={styling.publishedStudyStyle}>
                    <HvTypography className={styling.resourceNameStyle}>
                        {t("PublishedStudiesLabel")}
                    </HvTypography>
                    {props?.auditTracingData?.updated_values?.CurrentPublished?.toReversed().map((publishedData) => {
                        return (
                            <HvTypography key={`publishedData_${uid}`} className={styling.publishedDataStyle}>
                                {publishedData?.study_name} {t("v")}{publishedData?.version_num}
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

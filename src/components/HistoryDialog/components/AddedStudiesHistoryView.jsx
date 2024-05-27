import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";

const useStyles = makeStyles((theme) => ({
    projectNameStyle: {
        margin: "0px 0px -18px 25px"
    },
    studyNameStyle: {
        margin: "0px 0px -18px 42px",
        display: "flex"
    },
    resourceNameStyle: {
        margin: "-2px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`
    },
    studyChangeStyle: {
        lineHeight: "21px"
    }
}));

const AddedStudiesHistoryView = (props) => {
    const styling = useStyles();
    const { t } = useTranslation();

    return (
        <>
            <HvDialogContent className={styling.projectNameStyle}>
                <HvTypography className={styling.studyChangeStyle}>
                    {t("ChangedStudies")}
                </HvTypography>
            </HvDialogContent>
            {props?.auditTracingData?.updated_values?.AddedStudies?.map((study, index) => {
                return (
                        <HvDialogContent key={`added_${index}`} className={styling.studyNameStyle}>
                            <HvTypography>
                                {t("Added")}
                            </HvTypography>
                            <HvTypography className={styling.resourceNameStyle}>
                                {study}
                            </HvTypography>
                        </HvDialogContent>
                )
            })}
            {props?.auditTracingData?.updated_values?.DeletedStudies?.map((study, index) => {
                return (
                        <HvDialogContent key={`removed_${index}`} className={styling.studyNameStyle}>
                            <HvTypography>
                                {t("Removed")}
                            </HvTypography>
                            <HvTypography className={styling.resourceNameStyle}>
                                {study}
                            </HvTypography>
                        </HvDialogContent>
                )
            })}
        </>
    )
};

AddedStudiesHistoryView.propTypes = {
    auditTracingData: PropTypes.object
};

export default AddedStudiesHistoryView;

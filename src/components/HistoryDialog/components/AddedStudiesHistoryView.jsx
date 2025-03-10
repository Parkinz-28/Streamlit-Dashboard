import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { styles } from './styles';
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { v4 as uuidv4 } from 'uuid';


const AddedStudiesHistoryView = (props) => {
    const styling = styles;
    const { t } = useTranslation();
    const uid = uuidv4();

    return (
        <>
            <HvDialogContent className={styling.projectNameStyle}>
                <HvTypography className={styling.studyChangeStyle}>
                    {t("Projects.ChangedStudies")}
                </HvTypography>
            </HvDialogContent>
            {props?.auditTracingData?.updated_values?.AddedStudies?.map((study) => {
                return (
                        <HvDialogContent key={`added_${study}_${uid}`} className={styling.studyNameStyle}>
                            <HvTypography>
                                {t("Projects.Added")}
                            </HvTypography>
                            <HvTypography className={styling.resourceNameStyle}>
                                {study}
                            </HvTypography>
                        </HvDialogContent>
                )
            })}
            {props?.auditTracingData?.updated_values?.DeletedStudies?.map((study) => {
                return (
                        <HvDialogContent key={`removed_${study}_${uid}`} className={styling.studyNameStyle}>
                            <HvTypography>
                                {t("Projects.Removed")}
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

export default React.memo(AddedStudiesHistoryView);

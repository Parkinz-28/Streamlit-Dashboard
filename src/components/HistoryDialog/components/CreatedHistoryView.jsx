import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { styles } from './styles';
import { useTranslation } from "react-i18next";
import { FALSE } from "@core/constants";
import PropTypes from "prop-types";


const CreatedHistoryView = (props) => {
    const styling = styles;
    const { t } = useTranslation();

    return (
        <>
            {props?.auditTracingData?.updated_values?.is_duplicate?.new === FALSE ? (
                <HvDialogContent className={styling.projectNameStyle}>
                    <HvTypography>
                        {t("Projects.CreatedProject")}
                    </HvTypography>
                    < HvTypography className={styling.resourceNameStyle} id="historyProject-name">
                        {props?.auditTracingData?.updated_values?.project_name?.new}
                    </HvTypography>
                </HvDialogContent >) : (
                <>
                    <HvDialogContent className={styling.projectNameStyle}>
                        <HvTypography>
                            {t("Projects.CreatedProject")}
                        </HvTypography>
                        < HvTypography className={styling.resourceNameStyle} id="historyProject-name">
                            {props?.auditTracingData?.updated_values?.project_name?.new}
                        </HvTypography>
                    </HvDialogContent>
                    {props?.auditTracingData?.note &&
                        <HvDialogContent className={styling.copiedProjectNameStyle}>
                            <HvTypography>
                                {props?.auditTracingData?.note.split('-')[0]}
                            </HvTypography>
                            <HvTypography className={styling.projectCopiedName}>
                                {props?.auditTracingData?.note.split('-').length===3 && props?.auditTracingData?.note.split('-')[1]}
                            </HvTypography>
                            <HvTypography>
                                {props?.auditTracingData?.note.split('-').length===3 &&  props?.auditTracingData?.note.split('-')[2].toLowerCase()}
                            </HvTypography>
                        </HvDialogContent>
                    }
                </>
            )
            }
        </>
    )
};

CreatedHistoryView.propTypes = {
    auditTracingData: PropTypes.object
};

export default React.memo(CreatedHistoryView);

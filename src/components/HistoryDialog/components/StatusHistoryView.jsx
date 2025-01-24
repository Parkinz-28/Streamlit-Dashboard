import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { styles } from './styles';
import { useTranslation } from "react-i18next";
import { ACTIVE, ARCHIVED } from "@core/constants";
import PropTypes from "prop-types";


const StatusHistoryView = (props) => {
    const styling = styles;
    const { t } = useTranslation();

    const getProjectStatus = (status) => {
        if(status === ACTIVE){
            return t("Projects.Unarchived")
        }
        else if(status === ARCHIVED){
            return t("Projects.Archived")
        }
    }

    return (
            <HvDialogContent className={styling.projectNameStyle}>
                <HvTypography className={styling.resourceNameStyle}>
                    {t("Projects.ChangedState")}
                </HvTypography>
                <HvTypography className={styling.stateStyle}>
                    {getProjectStatus(props?.auditTracingData?.updated_values?.status?.new)}
                </HvTypography>
            </HvDialogContent>
    )
};

StatusHistoryView.propTypes = {
    auditTracingData: PropTypes.object
};

export default React.memo(StatusHistoryView);

import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { styles } from './styles';
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import PropTypes from "prop-types";

const VisibilityHistoryView = (props) => {
    const styling = styles;
    const { t } = useTranslation();

    return (
            <HvDialogContent className={styling.projectNameStyle}>
                <HvTypography className={styling.shortNameHistoryResourceNameStyle}>
                    {t("Projects.ChangedVisibilty")}
                </HvTypography>
                <HvTypography className={styling.oldStateStyle}>
                {props?.auditTracingData?.updated_values?.visibility?.old}
                </HvTypography>
                {<img alt='' className={styling.StageHistoryNextStyle} src={ICONS.NEXT} />}
                <HvTypography className={styling.stateStyle}>
                    {props?.auditTracingData?.updated_values?.visibility?.new}
                </HvTypography>
            </HvDialogContent>
    )
};

VisibilityHistoryView.propTypes = {
    auditTracingData: PropTypes.object
};

export default React.memo(VisibilityHistoryView);

import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { styles } from './styles';
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";


const DeletedStationHistoryView = (props) => {
    const styling = styles;
    const { t } = useTranslation();

    return (
        <>
            {props?.auditTracingData?.updated_values?.DeletedStation?.map((station, index) => {
                return (
                        <HvDialogContent key={station?.id} className={styling.projectNameStyle}>
                            <HvTypography>
                                {t("Projects.DeletedStation")}
                            </HvTypography>
                            <HvTypography className={styling.resourceNameStyle}>
                                {station?.station_shortname}
                            </HvTypography>
                        </HvDialogContent>
                )
            })}
        </>
    )
};

DeletedStationHistoryView.propTypes = {
    auditTracingData: PropTypes.object
};

export default React.memo(DeletedStationHistoryView);

import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { styles } from './styles';
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";


const AddedStationHistoryView = (props) => {
    const styling = styles;
    const { t } = useTranslation();

    return (
        <>
            {props?.auditTracingData?.updated_values?.AddedStation?.map((station, index) => {
                return (
                    <>
                        <HvDialogContent className={styling.projectNameStyle}>
                            <HvTypography className={styling.stationNameStyle}>
                                {t("AddedStation")}
                            </HvTypography>
                            <HvTypography className={styling.stateStyle}>
                                {station?.station_shortname}
                            </HvTypography>
                        </HvDialogContent>
                        <HvDialogContent className={styling.projectNameStyle}>
                            <HvTypography className={styling.stationContentStyle}>
                                {t("StationCountryLabel")}
                            </HvTypography>
                            <HvTypography className={styling.stateStyle}>
                                {station?.country_name}
                            </HvTypography>
                        </HvDialogContent>
                        <HvDialogContent className={styling.projectNameStyle}>
                            <HvTypography className={styling.stationContentStyle}>
                                {t("Site")}
                            </HvTypography>
                            <HvTypography className={styling.stateStyle}>
                                {station?.station_name}
                            </HvTypography>
                        </HvDialogContent>
                        <HvDialogContent className={styling.projectNameStyle}>
                            <HvTypography className={styling.stationContentStyle}>
                                {t("Environment")}
                            </HvTypography>
                            <HvTypography className={styling.stateStyle}>
                                {station?.environment_name}
                            </HvTypography>
                        </HvDialogContent>
                        <HvDialogContent className={styling.projectNameStyle}>
                            <HvTypography className={styling.stationContentStyle}>
                                {t("Configuration")}
                            </HvTypography>
                            <HvTypography className={styling.stateStyle}>
                                {station?.configuration_name}
                            </HvTypography>
                        </HvDialogContent>
                    </>
                )
            })}
        </>
    )
};

AddedStationHistoryView.propTypes = {
    auditTracingData: PropTypes.object
};

export default React.memo(AddedStationHistoryView);

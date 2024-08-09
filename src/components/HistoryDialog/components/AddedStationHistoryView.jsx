import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";

const useStyles = makeStyles((theme) => ({
    projectNameStyle: {
        margin: "0px 0px -18px 25px",
        display: "flex",
    },
    stationNameStyle: {
        margin: "0px 0px 0px 0px",
        lineHeight: "21px"
    },
    stationContentStyle: {
        margin: "0px 0px 0px 16px",
        lineHeight: "21px"
    },
    stateStyle: {
        margin: "1px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`
    }
}));

const AddedStationHistoryView = (props) => {
    const styling = useStyles();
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

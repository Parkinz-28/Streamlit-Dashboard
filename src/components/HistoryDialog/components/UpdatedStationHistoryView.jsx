import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { COUNTRY, SITE, CONFIGURATIONNAME, ENVIRONMENT } from "@core/constants";
import PropTypes from "prop-types";
import { v4 as uuidv4 } from 'uuid';

const useStyles = makeStyles((theme) => ({
    resourceNameStyle: {
        margin: "-2px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`
    },
    resourceStationStyle: {
        margin: "1px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`
    },
    resourceOldNameStyle: {
        margin: "-2px 0px 0px 5px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
        padding: "2px 4px 2px 4px",
        textDecoration: "line-through",
        color: `${theme.hv.palette.atmosphere.atmo5}`
    },
    projectNameStyle: {
        margin: "0px 0px -18px 25px",
        display: "flex",
        lineHeight: "21px"
    },
    stationNameStyle: {
        margin: "-15px 0px -18px 42px",
        display: "flex"
    },
    stationFieldStyle: {
        margin: "0px 0px 0px 0px",
    },
    nextStyle: {
        marginLeft: "5px",
        width: "9px"
    },
    changeSnNameStyle: {
        margin: "0px 0px 0px 0px",
        lineHeight: "21px"
    },
}));

const UpdatedStationHistoryView = (props) => {
    const styling = useStyles();
    const { t } = useTranslation();
    const { uid } = uuidv4();

    if (!props?.auditTracingData?.updated_values?.UpdatedStation) {
        return null;
    }

    const groupedStations = props?.auditTracingData?.updated_values?.UpdatedStation?.reduce((acc, station) => {
        if (!acc[station.station_shortname]) {
            acc[station.station_shortname] = [];
        }
        acc[station.station_shortname].push(station);
        return acc;
    }, {}); 
        return (
        <>
            {Object.entries(groupedStations).map(([shortname, stations]) => (
                <>
                    <HvDialogContent className={styling.projectNameStyle}>
                        <HvTypography className={styling.changeSnNameStyle}>
                            {t("ChangedStation")}
                        </HvTypography>
                        <HvTypography className={styling.resourceStationStyle}>
                            {shortname}
                        </HvTypography>
                    </HvDialogContent>
                    {stations.map((station) => (
                        <HvDialogContent key={`station_${uid}`} className={styling.stationNameStyle}>
                            {station?.attribute === COUNTRY ? (
                                <>
                                    <HvTypography className={styling.stationFieldStyle}>
                                        {t("StationCountryLabel")}
                                    </HvTypography>
                                    <HvTypography className={styling.resourceOldNameStyle}>
                                        {station?.old}
                                    </HvTypography>
                                    <img alt='' className={styling.nextStyle} src={ICONS.NEXT} />
                                    <HvTypography className={styling.resourceNameStyle}>
                                        {station?.new}
                                    </HvTypography>
                                </>) : ""}
                            {station?.attribute === SITE ? (
                                <>
                                    <HvTypography className={styling.stationFieldStyle}>
                                        {t("Site")}
                                    </HvTypography>
                                    <HvTypography className={styling.resourceOldNameStyle}>
                                        {station?.old}
                                    </HvTypography>
                                    <img alt='' className={styling.nextStyle} src={ICONS.NEXT} />
                                    <HvTypography className={styling.resourceNameStyle}>
                                        {station?.new}
                                    </HvTypography>
                                </>
                            ) : ""}
                            {station?.attribute === ENVIRONMENT ? (
                                <>
                                    <HvTypography className={styling.stationFieldStyle}>
                                        {t("Environment")}
                                    </HvTypography>
                                    <HvTypography className={styling.resourceOldNameStyle}>
                                        {station?.old}
                                    </HvTypography>
                                    <img alt='' className={styling.nextStyle} src={ICONS.NEXT} />
                                    <HvTypography className={styling.resourceNameStyle}>
                                        {station?.new}
                                    </HvTypography>
                                </>
                            ) : ""}
                            {station?.attribute === CONFIGURATIONNAME ? (
                                <>
                                    <HvTypography className={styling.stationFieldStyle}>
                                        {t("Configuration")}
                                    </HvTypography>
                                    <HvTypography className={styling.resourceOldNameStyle}>
                                        {station?.old}
                                    </HvTypography>
                                    <img alt='' className={styling.nextStyle} src={ICONS.NEXT} />
                                    <HvTypography className={styling.resourceNameStyle}>
                                        {station?.new}
                                    </HvTypography>
                                </>
                            ) : ""}
                        </HvDialogContent>
                    ))}
                </>
            ))}
        </>
    )
}

UpdatedStationHistoryView.propTypes = {
    auditTracingData: PropTypes.object
};

export default UpdatedStationHistoryView;

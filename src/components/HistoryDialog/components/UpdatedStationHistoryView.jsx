import React from "react";
import {
    HvTypography, HvDialogContent, HvOverflowTooltip
} from "@hitachivantara/uikit-react-core";
import { styles } from './styles';
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { COUNTRY, SITE, CONFIGURATIONNAME, ENVIRONMENT } from "@core/constants";
import PropTypes from "prop-types";
import { v4 as uuidv4 } from 'uuid';


const UpdatedStationHistoryView = (props) => {
    const styling = styles;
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
                    <HvDialogContent className={styling.updatedMemberProjectNameStyle1}>
                        <HvTypography className={styling.changeSnNameStyle}>
                            {t("Projects.ChangedStation")}
                        </HvTypography>
                        <HvTypography className={styling.stateStyle}>
                            {shortname}
                        </HvTypography>
                    </HvDialogContent>
                    {stations.map((station) => (
                        <HvDialogContent key={`station_${uid}`} className={styling.updatedMemberStationNameStyle}>
                            {station?.attribute === COUNTRY ? (
                                <>
                                    <HvTypography className={styling.stationFieldStyle}>
                                        {t("Projects.StationCountryLabel")}
                                    </HvTypography>
                                    < HvOverflowTooltip data = {station?.old} className={styling.updateStationResourceOldNameStyle}></ HvOverflowTooltip>
                                    <img alt='' className={styling.nextStyle} src={ICONS.NEXT} />
                                    < HvOverflowTooltip data = {station?.new} className={styling.updateStationResourceNameStyle}> {station?.new}  </ HvOverflowTooltip>
                                </>) : ""}
                            {station?.attribute === SITE ? (
                                <>
                                    <HvTypography className={styling.stationFieldStyle}>
                                        {t("Projects.Site")}
                                    </HvTypography>
                                       {station?.old?.length  > 13 ? < HvOverflowTooltip data = {station?.old} className={styling.updateStationResourceOldNameStyle}></ HvOverflowTooltip> : <HvTypography className={styling.updateStationResourceOldNameStyle}>
                                        {station?.old}
                                    </HvTypography>}
                                    <img alt='' className={styling.nextStyle} src={ICONS.NEXT} />
                                     { station?.new?.length >13 ? < HvOverflowTooltip data = {station?.new} className={styling.updateStationResourceNameStyle}> {station?.new}  </ HvOverflowTooltip> :  <HvTypography className={styling.updateStationResourceNameStyle}>
                                        {station?.new}
                                    </HvTypography>}                                </>
                            ) : ""}
                            {station?.attribute === ENVIRONMENT ? (
                                <>
                                    <HvTypography className={styling.stationFieldStyle}>
                                        {t("Projects.Environment")}
                                    </HvTypography>
                                    < HvOverflowTooltip data = {station?.old} className={styling.resourceOldNameStyle}> {station?.new}  </ HvOverflowTooltip>
                                    <img alt='' className={styling.nextStyle} src={ICONS.NEXT} />
                                    < HvOverflowTooltip data = {station?.new} className={styling.updateStationResourceNameStyle}> {station?.new}  </ HvOverflowTooltip>
                                </>
                            ) : ""}
                            {station?.attribute === CONFIGURATIONNAME ? (
                                <>
                                    <HvTypography className={styling.stationFieldStyle}>
                                        {t("Global.Configuration")}
                                    </HvTypography>
                                    <HvTypography className={styling.updateStationResourceOldNameStyle}>
                                        {station?.old}
                                    </HvTypography>
                                    <img alt='' className={styling.nextStyle} src={ICONS.NEXT} />
                                    < HvOverflowTooltip data = {station?.new} className={styling.updateStationResourceNameStyle}> {station?.new}  </ HvOverflowTooltip>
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

export default React.memo(UpdatedStationHistoryView);

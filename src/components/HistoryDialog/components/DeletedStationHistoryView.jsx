import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";

const useStyles = makeStyles((theme) => ({
    projectNameStyle: {
        margin: "2px 0px -18px 25px",
        display: "flex"
    },
    resourceNameStyle: {
        margin: "-2px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`
    }
}));

const DeletedStationHistoryView = (props) => {
    const styling = useStyles();
    const { t } = useTranslation();

    return (
        <>
            {props?.auditTracingData?.updated_values?.DeletedStation?.map((station, index) => {
                return (
                        <HvDialogContent key={station?.id} className={styling.projectNameStyle}>
                            <HvTypography>
                                {t("DeletedStation")}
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

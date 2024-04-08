import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";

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
                    <>
                        <HvDialogContent className={styling.projectNameStyle}>
                            <HvTypography>
                                {t("DeletedStation")}
                            </HvTypography>
                            <HvTypography className={styling.resourceNameStyle}>
                                {station?.station_shortname}
                            </HvTypography>
                        </HvDialogContent>
                    </>
                )
            })}
        </>
    )
};

export default React.memo(DeletedStationHistoryView);

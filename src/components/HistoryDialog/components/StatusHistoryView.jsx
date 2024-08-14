import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { ACTIVE, ARCHIVED } from "@core/constants";
import PropTypes from "prop-types";

const useStyles = makeStyles((theme) => ({
    projectNameStyle: {
        margin: "0px 0px -18px 25px",
        display: "flex"
    },
    resourceNameStyle: {
        marginRight: "5px",
        lineHeight: "21px"
    },
    stateStyle: {
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
        padding: "2px 4px 2px 4px"
    }
}));

const StatusHistoryView = (props) => {
    const styling = useStyles();
    const { t } = useTranslation();

    const getProjectStatus = (status) => {
        if(status === ACTIVE){
            return t("Unarchived")
        }
        else if(status === ARCHIVED){
            return t("Archived")
        }
    }

    return (
            <HvDialogContent className={styling.projectNameStyle}>
                <HvTypography className={styling.resourceNameStyle}>
                    {t("ChangedState")}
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

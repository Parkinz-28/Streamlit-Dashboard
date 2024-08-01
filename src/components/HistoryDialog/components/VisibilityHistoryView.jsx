import React from "react";
import {
    HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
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
    oldStateStyle: {
        color: `${theme.hv.palette.atmosphere.atmo5}`,
        textDecoration: "line-through",
        margin: "1px 5px 0px 0px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`
    },
    stateStyle: {
        margin: "1px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`
    },
    nextStyle: {
        width: "9px"
    }
}));

const VisibilityHistoryView = (props) => {
    const styling = useStyles();
    const { t } = useTranslation();

    return (
            <HvDialogContent className={styling.projectNameStyle}>
                <HvTypography className={styling.resourceNameStyle}>
                    {t("ChangedVisibilty")}
                </HvTypography>
                <HvTypography className={styling.oldStateStyle}>
                {props?.auditTracingData?.updated_values?.visibility?.old}
                </HvTypography>
                {<img alt='' className={styling.nextStyle} src={ICONS.NEXT} />}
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

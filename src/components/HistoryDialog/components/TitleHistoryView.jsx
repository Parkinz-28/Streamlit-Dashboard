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
    display: "flex",
    flexWrap: "wrap",
    lineHeight: "21px"
  },
  titleNameStyle: {
    margin: "2px 0px 0px 0px",
  },
  oldTitleStyle: {
    textDecoration: "line-through",
    backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
    padding: "2px 4px 2px 4px",
    marginLeft: "5px",
    color: `${theme.hv.palette.atmosphere.atmo5}`
  },
  newTitleStyle: {
    backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
    padding: "2px 4px 2px 4px",
    marginLeft: "5px"
  },
  nextStyle: {
    marginLeft: "5px",
    width: "9px"
  }
}));

const TitleHistoryView = (props) => {
  const styling = useStyles();
  const { t } = useTranslation();

  return (
      <HvDialogContent className={styling.projectNameStyle}>
        <HvTypography className={styling.titleNameStyle}>
          {t("ResourceHeaderName")}
        </HvTypography>
        <HvTypography  className={styling.oldTitleStyle}>
          {props?.auditTracingData?.updated_values?.project_name?.old}
        </HvTypography>
        <img alt='' className={styling.nextStyle} src={ICONS.NEXT} />
        <HvTypography className={styling.newTitleStyle}>
          {props?.auditTracingData?.updated_values?.project_name?.new}
        </HvTypography>
      </HvDialogContent>
  )
};

TitleHistoryView.propTypes = {
  auditTracingData: PropTypes.object
};

export default TitleHistoryView;

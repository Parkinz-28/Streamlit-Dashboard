import React from "react";
import {
  HvTypography, HvDialogContent, HvOverflowTooltip, HvTooltip
} from "@hitachivantara/uikit-react-core";
import { styles } from './styles';
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import PropTypes from "prop-types";


const TitleHistoryView = (props) => {
  const styling = styles;
  const { t } = useTranslation();

  return (
      <HvDialogContent className={styling.TitleHistoryProjectNameStyle}>
        <HvTypography className={styling.TitleHistoryTitleNameStyle}>
          {t("Global.ResourceHeaderName")}
        </HvTypography>
        <HvTooltip>
           {props?.auditTracingData?.updated_values?.project_name?.old?.length > 13 ? < HvOverflowTooltip data = {props?.auditTracingData?.updated_values?.project_name?.old} className={styling.TitleHistoryOldTitleStyle}></ HvOverflowTooltip> : <HvTypography className={styling.TitleHistoryOldTitleStyle}> {props?.auditTracingData?.updated_values?.project_name?.old} </HvTypography>}
        </HvTooltip>
        <img alt='' className={styling.nextStyle} src={ICONS.NEXT} />
        <HvTooltip>
           {props?.auditTracingData?.updated_values?.project_name?.new?.length  > 13 ? < HvOverflowTooltip data = {props?.auditTracingData?.updated_values?.project_name?.new} className={styling.TitleHistoryNewTitleStyle}></ HvOverflowTooltip> : <HvTypography className={styling.TitleHistoryNewTitleStyle}>{props?.auditTracingData?.updated_values?.project_name?.new}</HvTypography>}
        </HvTooltip>
        </HvDialogContent>
  )
};

TitleHistoryView.propTypes = {
  auditTracingData: PropTypes.object
};

export default React.memo(TitleHistoryView);

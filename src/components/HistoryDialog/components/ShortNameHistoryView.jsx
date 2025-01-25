import React from "react";
import {
  HvTypography, HvDialogContent
} from "@hitachivantara/uikit-react-core";
import { styles } from './styles';
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import PropTypes from "prop-types";


const ShortNameHistoryView = (props) => {
  const styling = styles;
  const { t } = useTranslation();
  return (
      <HvDialogContent className={styling.shortNameHistoryProjectNameStyle}>
        <HvTypography className={styling.shortNameHistoryResourceNameStyle}>
          {t("Projects.ShortTitleName")}
        </HvTypography>
        <HvTypography className={styling.shortNameHistoryOldTitleStyle}>
          {props?.auditTracingData?.updated_values?.short_name?.old}
        </HvTypography>
        <img alt='' className={styling.nextStyle} src={ICONS.NEXT} />
        <HvTypography className={styling.newTitleStyle}>
          {props?.auditTracingData?.updated_values?.short_name?.new}
        </HvTypography>
      </HvDialogContent>
  )
};

ShortNameHistoryView.propTypes = {
  auditTracingData: PropTypes.object
};

export default React.memo(ShortNameHistoryView);
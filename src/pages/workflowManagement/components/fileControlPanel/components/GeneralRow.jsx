import React from "react";
import { useTranslation } from "react-i18next";
import { HvAccordion, HvInput, HvListContainer, HvListItem, HvTypography } from "@hitachivantara/uikit-react-core";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";

/**
 * Layout to render row for general of input section
 * @returns 
 */
const GeneralRow = () => {
  const classes = fileInputOutputStyles;
  const { t } = useTranslation();

  return (
    <HvAccordion className={classes.accordionStyle} label={t("General")} classes={{label: classes.inputRowLabel}}>
      <HvListContainer>
        <HvListItem className={classes.listItemGeneral}>
          <div className={classes.itemGeneralRow}>
            <HvTypography>{t("MergedFileName")}</HvTypography>
            <HvInput type={"text"} className={classes.generalFileSection} defaultValue={"File Merger_A_[Date]-[time]"} />
          </div>
        </HvListItem>
      </HvListContainer>
    </HvAccordion>
  );
};

export default GeneralRow;

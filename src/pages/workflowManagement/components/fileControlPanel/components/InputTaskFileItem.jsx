import React from "react";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { HvCheckBox, HvListItem, HvTypography } from "@hitachivantara/uikit-react-core";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";

const InputTaskFileItem = () => {
  const classes = fileInputOutputStyles;
  const { t } = useTranslation();

  /**
   * Method to render the label with the node of html for a checkbox in a row
   * @returns 
   */
   const renderCheckboxLabel = () => {
    return (
        <HvTypography className={classes.inputItemLabel}>
            <HvTypography className={classes.inputItemNavIcon}>{t("@")}</HvTypography>
            <img
                className={classes.inputDocIcon}
                src={ICONS.DOC_BLACK}
                alt="doc-icon"
            />
            <HvTypography className={classes.inputFileText}>
                {"filename.mat | 100KB"}
            </HvTypography>
        </HvTypography>
    );
  };

  return (
    <HvListItem className={classes.listItem}>
      <HvCheckBox label={renderCheckboxLabel()} className={classes.inputItemCheckbox} />
    </HvListItem>
  );
};

export default InputTaskFileItem;

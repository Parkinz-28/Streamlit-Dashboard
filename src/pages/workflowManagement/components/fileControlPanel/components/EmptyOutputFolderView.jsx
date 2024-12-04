import React from "react";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { HvButton, HvTypography } from "@hitachivantara/uikit-react-core";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";

const EmptyOutputFolderView = () => {
  const classes = fileInputOutputStyles;
  const { t } = useTranslation();

  const toggle = false;

  return (
    <div className={classes.folderOutputContent}>
      <div className={classes.outputFileSection}>
        <img src={toggle ? ICONS.DOC : ICONS.DOCBLUE} alt="doc-icon" />
        <HvTypography className={toggle ? classes.outputFolderText : classes.downloadTextColor} variant="normalText">
          {toggle ? t("CalculateToMergeFile") : "THE MOST AMAZING FILE.FILE"}
        </HvTypography>
        {
          !toggle && (
            <HvButton className={classes.downloadButton} variant="primaryGhost">
              {t("Download")}
            </HvButton>
          )
        }
      </div>
    </div>
  );
};

export default EmptyOutputFolderView;

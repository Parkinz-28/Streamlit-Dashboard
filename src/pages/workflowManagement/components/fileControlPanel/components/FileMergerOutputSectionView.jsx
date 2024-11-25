import React from "react";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { HvButton, HvInput, HvTypography } from "@hitachivantara/uikit-react-core";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";

/**
 * Component design to render the layout of output section of file task control panel.
 */
const FileMergerOutputSectionView = () => {
  const classes = fileInputOutputStyles;
  const appStyles = defaultAppStyles;
  const { t } = useTranslation();

  const toggle = true;

  return (
    <div className={classes.output}>
      <div className={classes.inputOutputBanner}>
        <div className={classes.bannerLeftAlign}>
          <img src={ICONS.OUTPUTICON} alt="output-icon" />
          <HvTypography>{t("Outputs")}</HvTypography>
        </div>
        <div className={classes.bannerRightAlign}>
          <HvInput
            id="search-output"
            type="search"
            placeholder="Search"
            className={`${appStyles.inputDefaultStyle} ${classes.searchBox}`}
          />
        </div>
      </div>
      <div className={classes.outputContent}>
        <div className={classes.outputFileSection}>
          <img src={toggle ? ICONS.DOC : ICONS.DOCBLUE} alt="doc-icon" />
          <HvTypography className={toggle ? classes.outputFolderText : classes.downloadTextColor}>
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
    </div>
  );
};

export default FileMergerOutputSectionView;

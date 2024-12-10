import React from "react";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { HvButton, HvInput, HvTypography } from "@hitachivantara/uikit-react-core";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import OutputFolder from "./OutputFolder";

/**
 * Component design to render the layout of output section of file task control panel.
 */
const FileOutputSectionView = () => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;
  const appStyles = defaultAppStyles;
  const { t } = useTranslation();

  return (
    <div className={classes.output}>
      <div className={classes.inputOutputBanner}>
        <div className={classes.bannerLeftAlign}>
          <img src={ICONS.OUTPUTICON} alt="output-icon" />
          <HvTypography>{t("Outputs")}</HvTypography>
        </div>
        <div className={classes.bannerRightAlign}>
          <div className={classes.collectorOutputBtnSection}>
            <HvTypography className={classes.fileCount}>{"13 FILES"}</HvTypography>
            <HvButton variant="semantic" className={classes.downloadAssetsBtn}>
              <img alt="download-assets-icon" src={ICONS.DOWNLOADBLUE} className={classes.downloadBtnIcon} />
              {t("DownloadAssests")}
            </HvButton>
          </div>
          <HvInput
            id="search-output"
            type="search"
            placeholder="Search"
            className={`${appStyles.inputDefaultStyle} ${classes.searchBox}`}
          />
        </div>
      </div>
      {<OutputFolder />}
    </div>
  );
};

export default FileOutputSectionView;

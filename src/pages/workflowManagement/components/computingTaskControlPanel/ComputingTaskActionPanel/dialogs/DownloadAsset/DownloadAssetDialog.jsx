import React from 'react';
import {
  HvDialog,
  HvDialogActions,
  HvButton,
  HvDialogTitle,
  HvTypography,
  HvDialogContent,
  theme,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";

import useDownloadAssetDialog from "./useDownloadAssetDialog";
import { css } from '@emotion/css';

const styles = {
  dialogPopUp: css({
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "600px",
      height: "600px",
    },
  }),
  dialogActions: css({
    flex: "none !important",
    margin: "0 20px",
    padding: "20px 0",
  }),
  dialogBorder: css({
    padding: "10px !important",
    borderTop: `10px solid ${theme.colors.atmo1}`,
    borderBottom: `10px solid ${theme.colors.atmo1}`,
    marginLeft: "10px"
  }),
  dialogTitle: css({
    flex: "none !important",
    paddingTop: "20px",
  }),
  dialogSubTitle: css({
    padding: "0px 0 10px 0",
    margin: "0px 20px 0px 20px",
    borderBottom: `3px solid ${theme.colors.atmo2}`,
  }),
  checkBox: css({
    margin: "3px 10px",
    width: "20px",
    height: "20px",
    display: "inlineBlock",
    verticalAlign: "middle",
  }),
};

const DownloadAssetDialog = (props) => {
  const {
    onDownloadCloseClick,
    onDownloadClick,
    assetList,
    fileExport,
    selectedAssets,
    isLoading,
    setIsLoading,
  } = useDownloadAssetDialog(props);
  const styling = styles;
  const { t } = useTranslation();

  return (
    <>
      <HvDialog
        disableBackdropClick
        id="assetDialog"
        open={props.openDialog}
        className={styling.dialogPopUp}
        onClose={isLoading ? null : onDownloadCloseClick}
      >
        <HvDialogTitle className={styling.dialogTitle}>
          <HvTypography id="DownloadAssetsBtn" variant="xxsTitle">{t("ControlPanel.DownloadAssets")}</HvTypography>
        </HvDialogTitle>
        <HvTypography className={styling.dialogSubTitle}>
          {t("ControlPanel.DownloadAssetsSubTitle")}
        </HvTypography>

        <HvDialogContent className={styling.dialogBorder} indentContent>
          {assetList.map((asset, index) => (
            <div key={index}>
              <input
                type="checkbox"
                className={styling.checkBox}
                checked={selectedAssets.includes(asset)}
                onChange={(e) => fileExport(e, asset)}
                disabled={isLoading}
              />
              <span>{asset?.fileName}</span>
            </div>
          ))}
        </HvDialogContent>

        <HvDialogActions className={styling.dialogActions}>
          <HvButton
            id="cancel"
            variant="secondaryGhost"
            disabled={isLoading}
            onClick={onDownloadCloseClick}
          >
            {t("Buttons.Cancel")}
          </HvButton>
          <HvButton
            id="download"
            variant="primary"
            disabled={isLoading || selectedAssets.length == 0}
            onClick={() => {
              if (!isLoading && selectedAssets.length > 0) {
                setIsLoading(true);
                onDownloadClick(selectedAssets[0]);
              }
            }}
          >
            {isLoading ? t("Buttons.DownloadingFiles") : t("Buttons.Download")}
          </HvButton>
        </HvDialogActions>
      </HvDialog>

    </>
  );
};

export default React.memo(DownloadAssetDialog);

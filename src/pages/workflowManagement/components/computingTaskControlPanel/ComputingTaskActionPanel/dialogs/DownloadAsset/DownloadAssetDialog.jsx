import React from 'react';
import {
  HvDialog,
  HvDialogActions,
  HvButton,
  HvDialogTitle,
  HvTypography,
  HvDialogContent,
  theme,
  HvGrid,
  HvCheckBox,
  HvLoading,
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
    "& .HvDialog-closeButton": {
      display : "none" ,
    },
  }),
  dialogActions: css({
    flex: "none !important",
    margin: "0 20px",
    padding: "20px 0",
  }),
  dialogBorder: css({
    padding: "10px !important",
    marginLeft: "10px"
  }),
  dialogTitle: css({
    flex: "none !important",
    paddingTop: "20px",
  }),
  dialogSubTitle: css({
    padding: "0px 0 10px 0",
    margin: "-10px 30px 0px 17px",
    borderBottom: `3px solid ${theme.colors.atmo2}`,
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
    isListLoading,
    handleSelectAll
  } = useDownloadAssetDialog(props);
  const styling = styles;
  const { t } = useTranslation();

  return (
      <HvDialog
        disableBackdropClick
        id="assetDialog"
        open={props.openDialog}
        className={styling.dialogPopUp}
        onClose={isLoading ? null : onDownloadCloseClick}
      >
        <HvDialogTitle className={styling.dialogTitle}>
          {t("ControlPanel.DownloadAssets")}
        </HvDialogTitle>
        <HvTypography className={styling.dialogSubTitle}>
          {t("ControlPanel.DownloadAssetsSubTitle")}
        </HvTypography>

        <HvDialogContent className={styling.dialogBorder} indentContent>
          {isListLoading ? (
            <HvGrid container alignItems={"center"} height={"100%"} width={"100%"} justifyContent={"center"} >
              <HvLoading />
            </HvGrid>
          ) : (
            <>
              <HvGrid container alignItems={"center"} justifyContent={"space-between"} >
                <HvGrid item>
                  <HvTypography>Assets Files</HvTypography>
                </HvGrid>
                <HvGrid item>
                  <HvCheckBox
                    label={t("Global.SelectAllLabel")}
                    indeterminate={
                      selectedAssets.length > 0 &&
                      selectedAssets.length < assetList.length
                    }
                    checked={
                      selectedAssets.length === assetList.length &&
                      assetList.length > 0
                    }
                    disabled={isLoading}
                    onChange={handleSelectAll}
                  />
                </HvGrid>
              </HvGrid>
              {assetList.map((asset) => (
                <HvGrid key={asset.name}>
                  <HvCheckBox
                    label={asset?.name}
                    checked={selectedAssets.includes(asset)}
                    onChange={(e) => fileExport(e, asset)}
                    disabled={isLoading}
                  />
                </HvGrid>
              ))}
            </>
          )}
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
            onClick={(e) => {
              if (!isLoading && selectedAssets.length > 0) {
                setIsLoading(true);
                onDownloadClick(e);
              }
            }}
          >
            {isLoading ? t("Buttons.DownloadingFiles") : t("Buttons.Download")}
          </HvButton>
        </HvDialogActions>
      </HvDialog>
  );
};

export default React.memo(DownloadAssetDialog);

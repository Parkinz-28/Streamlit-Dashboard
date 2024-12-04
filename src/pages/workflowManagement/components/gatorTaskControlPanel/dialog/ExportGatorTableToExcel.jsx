import React from "react";
import {
  HvDialog,
  HvDialogActions,
  HvButton,
  HvDialogTitle,
  HvTypography,
  HvDialogContent,
  HvLoading,
  HvGrid,
  HvCheckBox,
  HvWarningText,
  theme
} from "@hitachivantara/uikit-react-core";
import Divider from "@mui/material/Divider";
import { DocExcel } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import useExportGatorTableToExcel from "./useExportGatorTableToExcel";
import PropTypes from "prop-types";
import { css } from "@emotion/css";

const ExportGatorTableToExcel = (props) => {
  const styles = {
    dialogPopUp: css({
      overflow: "hidden",
      "& .HvDialog-paper": {
        width: "600px",
        height: "600px",
      },
    }),
    dialogAction: css({
      padding: "16px 16px 16px 0",
    }),
    dialogBorder: css({
      padding: "10px !important",
      borderTop: `10px solid ${theme.colors.atmo1}`,
      borderBottom: `10px solid ${theme.colors.atmo1}`,
      display: 'flex'
    }),
    dialogTitle: css({
      maxHeight: "68px",
      paddingTop: "16px",
      "& .HvDialogTitle-textWithIcon": {
        marginLeft: 4
      }
    }),
    dialogSubTitle: css({
      padding: "0px 0 10px 0",
      margin: "0px 20px 0px 20px",
      borderBottom: `3px solid ${theme.colors.atmo2}`,
    }),
    showCheckbox: css({
      flex: 1,
      textAlign: "right",
    }),
    nodeLabel: css({
      fontSize: "14px",
      fontWeight: 400,
      lineHeight: "20px",
      letterSpacing: "0.02em",
      display: "flex",
      justifyContent: "space-between",
    }),
    typographyContainer: css({
      display: "flex",
      justifyContent: "flex-end",
      alignItems: "center",
    }),
    exportTableStyle: css({
      fontSize: "16px",
      lineHeight: "24px"
    }),
    dialogContentStyle: css({
      marginLeft: "0px",
      padding: "16px 0 16px 16px"
    }),
    selectAllCheckbox: css({
      "& .HvCheckBox-root .HvCheckBox-label": {
        fontWeight: 600
      }
    }),
    loadingStyle:css({
       padding: "0 2px 0 2px" 
    }),
    selectAll: css({
      paddingRight: 20
    })
  };

  const {
    closeExportPopup,
    isCheckAll,
    isTransposeChecked,
    handleCheckboxClick,
    handleSelectAll,
    isLoading,
    onExportClick,
    handleTransposeClick,
    selectedItems,
    showAlertMsg,
    isIndeterminate
  } = useExportGatorTableToExcel(props);
  const styling = styles;
  const { t } = useTranslation();
  const displaySelectAllCheckbox = () => {
    return (
      <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        className={styling.selectAllCheckbox}
      >
        <HvCheckBox
          label={t("SelectAllLabel")}
          indeterminate={isIndeterminate}
          checked={isCheckAll}
          onChange={handleSelectAll}
        />
      </HvGrid>
    );
  };

  const displayTransposeCheckbox = () => {
    return (
      <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        className={styling.selectAllCheckbox}
      >
        <HvCheckBox
          label={t("Transpose")}
          checked={isTransposeChecked}
          onChange={handleTransposeClick}
        />
      </HvGrid>
    )
  }

  return (
    <HvDialog
      disableBackdropClick
      id="exportCSV"
      open={props?.openExportDialog}
      className={styling.dialogPopUp}
      onClose={closeExportPopup}
    >
      <HvDialogTitle
        customIcon={<DocExcel />}
        className={styling.dialogTitle}
      >
        <HvTypography variant="xxsTitle" classes={{ xxsTitle: styling.exportTableStyle }}>
          {t("ExportTableToExcel")}
        </HvTypography>
      </HvDialogTitle>
      <Divider />

      <HvDialogContent indentContent className={styling.dialogContentStyle}>
        <HvTypography
          variant="xxsTitle"
          className={styling.typographyContainer}
        >
          <div className={styling.nodeLabel}>{t("Columns")}</div>
          <div className={styling.showCheckbox}>
            {displayTransposeCheckbox()}
          </div>
          <div className={styling.selectAll}>{displaySelectAllCheckbox()}</div>
        </HvTypography>
        <>{showAlertMsg ? <HvWarningText isVisible={true}>{t("SelectAtleastOneColumn")}</HvWarningText> : null}</>
        {selectedItems?.map((item) => {
          return (
            <div key={item.id}>
              <HvCheckBox
                checked={item.selectedItem === true}
                value={item?.sourceDisplayName}
                onChange={(e) => handleCheckboxClick(e, item)}
                label={item?.sourceDisplayName}
              />
            </div>
          );
        })}
      </HvDialogContent>

      <HvDialogActions className={styling.dialogAction}>
        <HvButton id="cancel" variant="secondaryGhost" onClick={closeExportPopup}>
          {t("Cancel")}
        </HvButton>
        <HvButton
          id="Export"
          variant="primary"
          onClick={onExportClick}
          startIcon={
            isLoading && (
              <HvLoading
                small
                color="white"
                className={styling.loadingStyle}
              ></HvLoading>
            )
          }
        >
          {isLoading ? t("Exporting") : t("Export")}
        </HvButton>
      </HvDialogActions>
    </HvDialog>
  );
};
ExportGatorTableToExcel.propTypes = {
  openExportDialog: PropTypes.bool,
};
export default React.memo(ExportGatorTableToExcel);

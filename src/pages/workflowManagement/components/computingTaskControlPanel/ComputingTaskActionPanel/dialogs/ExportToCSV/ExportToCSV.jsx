import React from "react";
import {
  HvDialog,
  HvDialogActions,
  HvButton,
  HvDialogTitle,
  HvTypography,
  HvDialogContent,
  HvLoading,
  HvSwitch,
  HvGrid,
  HvCheckBox,
  HvWarningText,
  theme
} from "@hitachivantara/uikit-react-core";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import Checkbox from "@mui/material/Checkbox";
import { DocCSV, Down } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import FormControlLabel from "@mui/material/FormControlLabel";
import useExportToCSV from "./useExportToCSV";
import { EXCLUDE_FROM_EXPORT, PARAMETER, DELETED_SOURCE } from "@core/constants";
import { css } from "@emotion/css";

const ExportToCSV = (props) => {
  const styles = {
    dialogPopUp: css({
      overflow: "hidden",
      "& .HvDialog-paper": {
        width: "600px",
        height: "600px",
      },
      "& .HvDialog-closeButton": {
        display: "none",
      },
    }),
    dialogAction: css({
      margin: "0 20px",
      padding: "20px 0",
    }),
    dialogBorder: css({
      padding: "10px !important",
      borderTop: `10px solid ${theme.colors.atmo1}`,
      borderBottom: `10px solid ${theme.colors.atmo1}`,
      margin: 0
    }),
    dialogTitle: css({
      maxHeight: "fit-content"
    }),
    dialogSubTitle: css({
      padding: "0px 0 10px 0",
      margin: "0px 20px 0px 20px",
      borderBottom: `3px solid ${theme.colors.atmo2}`,
    }),
    checkBox: css({
      marginLeft: "10px",
      marginRight: "10px",
      width: "20px",
      height: "20px",
      display: "inlineBlock",
      verticalAlign: "middle",
    }),
    csvLinkButton: css({
      textDecoration: "none",
      color: "white",
    }),
    switchBtn: css({
      padding: "0 0 0 10px",
    }),
    switchText: css({
      position: "relative",
      left: "10px",
      bottom: "3px",
    }),
    inputParamLabel: css({
      fontSize: "14px",
      fontWeight: 400,
      lineHeight: "20px",
      letterSpacing: "0.02em",
      margin: "10px 0 15px 0px",
      display: "flex",
      justifyContent: "space-between",
    }),
    outputParamLabel: css({
      fontSize: "14px",
      fontWeight: 400,
      lineHeight: "20px",
      letterSpacing: "0.02em",
      margin: "10px 0 15px 0px",
    }),
    accordionContainer: css({
      width: "100%",
      maxHeight: "32px",
      minHeight: "32px !important",
      margin: "0",
      backgroundColor: theme.colors.atmo2,
      flexDirection: "row-reverse",
      border: `1px solid ${theme.colors.atmo4}`,
      "&:hover": {
        "& $rightBase": {
          visibility: "visible",
        },
      },
      "& .MuiAccordionSummary-expandIconWrapper.Mui-expanded": {
        transform: "rotate(180deg)",
      },
      "& .MuiAccordionSummary-content": {
        marginLeft: theme.spacing(1),
        display: "flow-root",
      },
    }),
    accordionHeader: css({
      margin: "0 !important",
    }),
    accordionInputHeader: css({
      display: "block",
      margin: "0 !important",
    }),
    accordionRoot: css({
      borderLeft: 0,
    }),
    dataAccordionTable: css({
      padding: "0",
      borderLeft: `1px solid ${theme.colors.atmo4}`,
      borderRight: `1px solid ${theme.colors.atmo4}`,
    }),
    hideInputAccordion: css({
      display: "none",
    }),
    hideInputLabel: css({
      display: "none",
    }),
    checkBoxContainer: css({
      borderBottom: `1px solid ${theme.colors.atmo4}`,
      padding: "5px 16px 5px 75px",
    }),
    checkBoxStyle: css({
      color: `${theme.colors.secondary} !important`,
    }),
    typographyContainer: css({
      display: "flex",
      justifyContent: "flex-end",
      alignItems: "center",
    }),
    showCheckbox: css({
      flex: 1,
      textAlign: "right",
    }),
    controlLabel: css({
      marginRight: 0,
    }),
  };

  const {
    isSwitchClicked,
    handleSwitchClick,
    onDownloadCloseClick,
    dataExport,
    onExportClick,
    isLoading,
    groupLevelOutputCheckbox,
    groupLevelInputCheckbox,
    handleSelectAll,
    isCheckAll,
    isError,
    checkboxChecked,
    outputObjectLength,
    additionalConfigurationDetails,
    resolvedInputData,
    resolvedOutputData
  } = useExportToCSV(props);

  const styling = styles;
  const { t } = useTranslation();

  const getDisplayName = (name) => {
    const isSourceDeleted = name === DELETED_SOURCE;
    return isSourceDeleted ? t("ControlPanel.SourceNotFound") : name;
  }
  const getValesFromObject = (group) => {
    const values = Object.values(group)
      .filter((e) => e.type === PARAMETER)
      .sort((a, b) => a.order - b.order)
      .map((parameter) => {
        return getCheckBoxAndParameter(parameter);
      });
    return values;
  };

  const getAllCheckboxValues = (group) => {
    let checkTrueOrFalse = [];
    checkTrueOrFalse?.push(
      Object.values(group)
        .filter((item) => item?.type === PARAMETER)
        .every((item) => item?.checked === true)
    );
    return checkTrueOrFalse;
  };

  const getInputAccordion = () => {
    return resolvedInputData?.map((group, id) => {
      if (group?.hasOwnProperty(EXCLUDE_FROM_EXPORT)) {
        return null;
      }
      let isChecked = getAllCheckboxValues(group);
      return (
        <Accordion
          className={
            isSwitchClicked
              ? styling.accordionInputHeader
              : styling.hideInputAccordion
          }
          classes={{ root: styling.accordionRoot }}
          defaultExpanded
          id={`group${id}`}
        >
          <AccordionSummary
            expandIcon={<Down />}
            className={`${styling.accordionContainer}`}
          >
            <HvGrid container spacing={0}>
              <HvGrid item md={12} lg={12} xl={12}>
                <HvTypography variant="label">
                  <FormControlLabel
                    aria-label="accordion"
                    onClick={(event) => {
                      event.stopPropagation();
                    }}
                    onFocus={(event) => event.stopPropagation()}
                    classes={{ root: styling.controlLabel }}
                    control={
                      <Checkbox
                        checked={checkboxChecked ? isChecked.every((item) => item === true) : false}
                        onChange={(e) => groupLevelInputCheckbox(e, group)}
                        classes={{ root: styling.checkBoxStyle }}
                      />
                    }
                  />
                  {getDisplayName(group?.displayName)}
                </HvTypography>
              </HvGrid>
            </HvGrid>
          </AccordionSummary>
          <AccordionDetails className={styling.dataAccordionTable}>
            {getValesFromObject(group)}
          </AccordionDetails>
        </Accordion>
      );
    });
  };

  const getCheckBoxAndParameter = (parameter) => {
    return (
      <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        className={styling.checkBoxContainer}
      >
        <HvCheckBox
          label={parameter?.displayName}
          checked={parameter?.checked}
          value={parameter?.displayName}
          onChange={(e) => dataExport(e, parameter)}
        />
      </HvGrid>
    );
  };

  const getOutputAccordion = () => {
    return resolvedOutputData?.map((group, id) => {
      let isChecked = getAllCheckboxValues(group);
      return (
        <Accordion
          className={styling.accordionHeader}
          classes={{ root: styling.accordionRoot }}
          defaultExpanded
          id={`${"group"}${id}`}
        >
          <AccordionSummary
            expandIcon={<Down />}
            className={`${styling.accordionContainer}`}
          >
            <HvGrid container spacing={0}>
              <HvGrid item md={12} lg={12} xl={12}>
                <HvTypography variant="label">
                  <FormControlLabel
                    aria-label="accordion"
                    onClick={(event) => {
                      event.stopPropagation();
                    }}
                    classes={{ root: styling.controlLabel }}
                    onFocus={(event) => event.stopPropagation()}
                    control={
                      <Checkbox
                        checked={isChecked.every((item) => item === true)}
                        onChange={(e) => groupLevelOutputCheckbox(e, group)}
                        classes={{ root: styling.checkBoxStyle }}
                      />
                    }
                  />
                  {getDisplayName(group?.displayName)}
                </HvTypography>
              </HvGrid>
            </HvGrid>
          </AccordionSummary>
          <AccordionDetails className={styling.dataAccordionTable}>
            {getValesFromObject(group)}
          </AccordionDetails>
        </Accordion>
      );
    });
  };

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
          label={t("Global.SelectAllLabel")}
          checked={isCheckAll}
          onChange={(e) => handleSelectAll(e)}
        />
      </HvGrid>
    );
  };

  return (
    <HvDialog
      disableBackdropClick
      id="downloadDialog"
      open={props.openDialog}
      className={styling.dialogPopUp}
      onClose={onDownloadCloseClick}
    >
      <HvDialogTitle customIcon={<DocCSV />} className={styling.dialogTitle}>
        {t("ControlPanel.ExportExcel")}
      </HvDialogTitle>

      <div className={styling.switchBtn} id="exportSwitch">
        <HvSwitch
          onClick={handleSwitchClick}
          defaultChecked
          isSwitchClicked={isSwitchClicked}
          id="exportInputParameter"
        />
        <span className={styling.switchText}>{t("Export.InputParameterText")}</span>
      </div>

      <HvDialogContent className={styling.dialogBorder} indentContent>
        <HvTypography
          variant="xxsTitle"
          className={styling.typographyContainer}
        >
          <div
            className={
              isSwitchClicked
                ? styling.inputParamLabel
                : styling.hideInputLabel
            }
          >
            {t("Export.InputParameterLabel")}
          </div>
          {isSwitchClicked && (
            <div className={styling.showCheckbox}>
              {displaySelectAllCheckbox()}
            </div>
          )}
        </HvTypography>
        {isError ? (
          <HvWarningText isVisible={true}>
            {t("Export.SELECTATLEASTONEPARAMETER")}
          </HvWarningText>
        ) : null}
        {getInputAccordion()}
        {!(additionalConfigurationDetails?.ExcludeOutputParamsForExport) ? (
          <HvTypography variant="xxsTitle" className={styling.outputParamLabel}>
            {t("Export.OutputParameterLabel")}
          </HvTypography>) : null}
        {!(additionalConfigurationDetails?.ExcludeOutputParamsForExport) && getOutputAccordion()}
      </HvDialogContent>

      <HvDialogActions className={styling.dialogAction}>
        <HvButton id="cancel" variant="secondaryGhost" onClick={onDownloadCloseClick}>
          {t("Buttons.Cancel")}
        </HvButton>
        <HvButton
          id="Export"
          variant="primary"
          onClick={onExportClick}
          startIcon={
            checkboxChecked === false && Object.keys(outputObjectLength).length === 0 ? null
              :
              isLoading && (
                <HvLoading
                  small
                  color="white"
                  style={{ padding: "0 2px 0 2px" }}
                ></HvLoading>
              )
          }
        >
          {checkboxChecked === false && Object.keys(outputObjectLength).length === 0 ? t("Buttons.Export")
            :
            isLoading ? t("Buttons.Exporting") : t("Buttons.Export")}
        </HvButton>
      </HvDialogActions>
    </HvDialog>
  );
};

export default React.memo(ExportToCSV);

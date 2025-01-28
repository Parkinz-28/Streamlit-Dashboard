import React from "react";
import {
  HvDialog,
  HvDialogActions,
  HvButton,
  HvDialogTitle,
  HvTypography,
  HvDialogContent,
  HvGrid,
  HvCheckBox,
  HvWarningText,
  HvLoading,
  theme
} from "@hitachivantara/uikit-react-core";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import Divider from "@mui/material/Divider";
import { DocExcel, Down } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import FormControlLabel from "@mui/material/FormControlLabel";
import useExportTseToExcel from "./useExportTseToExcel";
import {
  PARAMETER,
  EMPTY_VALUE,
  MODEL_KEYS,
  MAIN_CIRCUIT_CONDITION,
  ROOM_CONDITION
} from "@core/constants";
import { css } from "@emotion/css";

const ExportTseToExcel = (props) => {
  const styles = {
    dialogPopUp: css({
      overflow: "hidden",
      "& .HvDialog-paper": {
        width: "600px",
        height: "600px",
        borderRadius: '6px'
      },
    }),
    dialogAction: css({
      margin: "0px",
      padding: "20px 0",
      borderTop: "1px solid rgba(0, 0, 0, 0.12)"
    }),
    dialogBorder: css({
      padding: "10px 15px 0px 24px !important",
      borderTop: `10px solid ${theme.colors.atmo1}`,
      borderBottom: `10px solid ${theme.colors.atmo1}`,
      margin:0
    }),
    dialogTitle: css({
      maxHeight: "fit-content",
      padding: "16px 0 16px 16px",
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
      padding: "20px 0 0 10px",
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
      display: "flex",
      justifyContent: "space-between",
      paddingBottom: '16px'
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
      padding: "5px 16px 2px 95px",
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
      position: 'relative',
      bottom: '8px',
      left: '6px'
    }),
    controlLabel: css({
      marginLeft: "-8px",
      marginRight: 0,
    }),
    exportBtn: css({
      marginRight: '20px'
    }),
    paramCheckboxContainer: css({
      borderBottom: `1px solid ${theme.colors.atmo4}`,
      padding: "5px 16px 0px 95px",
    }),
    accordionHeaderStyle: css({
      whiteSpace: "nowrap",
      width: "442px",
      overflow: "hidden",
      textOverflow: "ellipsis"
    })
  };

  const {
    onDownloadCloseClick,
    dataExport,
    onExportClick,
    isLoading,
    handleSelectAll,
    isCheckAll,
    isError,
    modelData,
    getAllCheckboxValues
  } = useExportTseToExcel(props);
  const styling = styles;
  const { t } = useTranslation();

  const getValesFromObject = (group) => {
    const values = Object.values(group)
      .filter((e) => e.type === PARAMETER)
      .sort((a, b) => a.order - b.order)
      .map((parameter) => {
        return getCheckBoxAndParameter(parameter, group);
      });
    return values;
  };

  const getAccordion = (parentKeyPath, parentObject, parentPaddingLeft) => {
    if (parentObject) {
      const groups = Object.entries(
        JSON.parse(JSON.stringify(parentObject))
      ).filter(([_, item]) => item.type === MODEL_KEYS.Group);
      return groups
        .sort(([__, aitem], [_, bitem]) => aitem.order - bitem.order)
        .map(([groupKey, group]) => {
          const keyPath = parentKeyPath.length
            ? parentKeyPath + "." + groupKey
            : groupKey;
          const groupPaddingLeft = parentPaddingLeft + 20;
          let isChecked = getAllCheckboxValues(group);
          return (
            <Accordion
              id={groupKey}
              className={styling.accordionHeader}
              classes={{ root: styling.accordionRoot }}
              defaultExpanded
            >
              <AccordionSummary
                expandIcon={<Down />}
                tabIndex={-1}
                className={styling.accordionContainer}
                style={{ paddingLeft: groupPaddingLeft }}
              >
                <HvGrid container spacing={0}>
                  <HvGrid item md={12} lg={12} xl={12}>
                    <div>
                      <HvTypography className={styling.accordionHeaderStyle} title={group.displayName}>
                        <FormControlLabel
                          aria-label="accordion"
                          onClick={(event) => {
                            event.stopPropagation();
                          }}
                          onFocus={(event) => event.stopPropagation()}
                          classes={{ root: styling.controlLabel }}
                          control={
                            <HvCheckBox
                              id={group.displayName}
                              checked={isChecked.every((item) => item === true)}
                              onChange={(e) =>
                                groupLevelInputCheckbox(e, group)
                              }
                              classes={{ root: styling.checkBoxStyle }}
                            />
                          }
                        />{" "}
                        {group.displayName}
                      </HvTypography>
                    </div>
                  </HvGrid>
                </HvGrid>
              </AccordionSummary>
              <AccordionDetails className={styling.dataAccordionTable}>
                {getAccordion(keyPath, group, groupPaddingLeft)}
                {getValesFromObject(group)}
              </AccordionDetails>
            </Accordion>
          );
        });
    }
  };

  const getCheckBoxAndParameter = (parameter, group) => {
    return (
      <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        className={group?.displayName === MAIN_CIRCUIT_CONDITION || group?.displayName === ROOM_CONDITION ?
          styling.paramCheckboxContainer :
          styling.checkBoxContainer}
      >
        <HvCheckBox
          label={parameter?.displayName}
            checked={Boolean(parameter?.checked)}
            value={parameter?.displayName}
            onChange={(e) => dataExport(e, parameter)}
        />
      </HvGrid>
    );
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
    <>
      <HvDialog
        disableBackdropClick
        id="downloadDialog"
        open={props.openTseExportDialog}
        className={styling.dialogPopUp}
        onClose={onDownloadCloseClick}
      >
        <HvDialogTitle customIcon={<DocExcel />} className={styling.dialogTitle}>
          <HvTypography variant="xxsTitle">{t("Export.ExportTaskToExcel")}</HvTypography>
        </HvDialogTitle>
        <Divider />

        <HvDialogContent className={styling.dialogBorder} indentContent>
          <HvTypography
            variant="xxsTitle"
            className={styling.typographyContainer}
          >
            <div
              className={styling.inputParamLabel
              }
              id="ParametersBtn"
            >
              {t("ControlPanel.Parameters")}
            </div>
            <div className={styling.showCheckbox}>
              {displaySelectAllCheckbox()}
            </div>
          </HvTypography>
          {isError ? (
            <HvWarningText isVisible={true}>
              {t("Export.SELECTATLEASTONEPARAMETER")}
            </HvWarningText>
          ) : null}
          {getAccordion(EMPTY_VALUE, modelData, -10)}
        </HvDialogContent>

        <HvDialogActions className={styling.dialogAction}>
          <HvButton id="cancel" variant="secondaryGhost" onClick={onDownloadCloseClick}>
            {t("Buttons.Cancel")}
          </HvButton>
          <HvButton
            id="Export"
            variant="primary"
            className={styling.exportBtn}
            onClick={onExportClick}
            startIcon={
              isLoading && (
                <HvLoading
                  small
                  color="white"
                  style={{ padding: "0 2px 0 2px" }}
                ></HvLoading>
              )
            }
          >            
             {isLoading ? t("Buttons.Exporting") : t("Buttons.Export")}
          </HvButton>
        </HvDialogActions>
      </HvDialog>
    </>
  );
};

export default React.memo(ExportTseToExcel);

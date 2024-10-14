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
  HvLoading
} from "@hitachivantara/uikit-react-core";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import Divider from "@mui/material/Divider";
import { DocExcel, Down } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import useExportTseToExcel from "./useExportTseToExcel";
import {
  PARAMETER,
  EMPTY_VALUE,
  MODEL_KEYS,
  MAIN_CIRCUIT_CONDITION,
  ROOM_CONDITION
} from "@core/constants";

const ExportTseToExcel = (props) => {
  const useStyles = makeStyles((theme) => ({
    dialogPopUp: {
      overflow: "hidden",
      "& .HvDialog-paper": {
        width: "600px",
        height: "600px",
        borderRadius: '6px'
      },
    },
    dialogAction: {
      margin: "0px",
      padding: "20px 0",
      borderTop: "1px solid rgba(0, 0, 0, 0.12)"
    },
    dialogBorder: {
      padding: "10px 15px 0px 24px !important",
      borderTop: `10px solid ${theme.hv.palette.atmosphere.atmo1}`,
      borderBottom: `10px solid ${theme.hv.palette.atmosphere.atmo1}`,
    },
    dialogTitle: {
      padding: "16px 0 16px 16px",
    },
    dialogSubTitle: {
      padding: "0px 0 10px 0",
      margin: "0px 20px 0px 20px",
      borderBottom: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
    },
    checkBox: {
      marginLeft: "10px",
      marginRight: "10px",
      width: "20px",
      height: "20px",
      display: "inlineBlock",
      verticalAlign: "middle",
    },
    csvLinkButton: {
      textDecoration: "none",
      color: "white",
    },
    switchBtn: {
      padding: "20px 0 0 10px",
    },
    switchText: {
      position: "relative",
      left: "10px",
      bottom: "3px",
    },
    inputParamLabel: {
      fontSize: "14px",
      fontWeight: 400,
      lineHeight: "20px",
      letterSpacing: "0.02em",
      display: "flex",
      justifyContent: "space-between",
      paddingBottom: '16px'
    },
    outputParamLabel: {
      fontSize: "14px",
      fontWeight: 400,
      lineHeight: "20px",
      letterSpacing: "0.02em",
      margin: "10px 0 15px 0px",
    },
    accordionContainer: {
      width: "100%",
      maxHeight: "32px",
      minHeight: "32px !important",
      margin: "0",
      backgroundColor: theme.hv.palette.atmosphere.atmo2,
      flexDirection: "row-reverse",
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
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
    },
    accordionHeader: {
      margin: "0 !important",
    },
    accordionInputHeader: {
      display: "block",
      margin: "0 !important",
    },
    accordionRoot: {
      borderLeft: 0,
    },
    dataAccordionTable: {
      padding: "0",
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    hideInputAccordion: {
      display: "none",
    },
    hideInputLabel: {
      display: "none",
    },
    checkBoxContainer: {
      borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      padding: "5px 16px 2px 75px",
    },
    checkBoxStyle: {
      color: `${theme.hv.palette.accent.acce1} !important`,
    },
    typographyContainer: {
      display: "flex",
      justifyContent: "flex-end",
      alignItems: "center",
    },
    showCheckbox: {
      flex: 1,
      textAlign: "right",
      position: 'relative',
      bottom: '8px',
      left: '6px'
    },
    controlLabel: {
      marginRight: 0,
    },
    exportBtn: {
      marginRight: '20px'
    },
    paramCheckboxContainer: {
      borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      padding: "5px 16px 0px 95px",
    }
  }));

  const {
    onDownloadCloseClick,
    dataExport,
    onExportClick,
    isLoading,
    groupLevelInputCheckbox,
    handleSelectAll,
    isCheckAll,
    isError,
    modelData,
    getAllCheckboxValues
  } = useExportTseToExcel(props);
  const styling = useStyles();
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
                    <div className={styling.accordionHeaderStyle}>
                      <HvTypography>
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
            checked={parameter?.checked}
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
          label={t("SelectAllLabel")}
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
          <HvTypography variant="xxsTitle">{t("ExportTaskToExcel")}</HvTypography>
        </HvDialogTitle>
        <Divider />

        <HvDialogContent className={styling.dialogBorder}>
          <HvTypography
            variant="xxsTitle"
            className={styling.typographyContainer}
          >
            <div
              className={styling.inputParamLabel
              }
              id="ParametersBtn"
            >
              {t("Parameters")}
            </div>
            <div className={styling.showCheckbox}>
              {displaySelectAllCheckbox()}
            </div>
          </HvTypography>
          {isError ? (
            <HvWarningText isVisible={true}>
              {t("SELECTATLEASTONEPARAMETER")}
            </HvWarningText>
          ) : null}
          {getAccordion(EMPTY_VALUE, modelData, -10)}
        </HvDialogContent>

        <HvDialogActions className={styling.dialogAction}>
          <HvButton id="cancel" category="ghost" onClick={onDownloadCloseClick}>
            {t("Cancel")}
          </HvButton>
          <HvButton
            id="Export"
            category="primary"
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
             {isLoading ? t("Exporting") : t("Export")}
          </HvButton>
        </HvDialogActions>
      </HvDialog>
    </>
  );
};

export default React.memo(ExportTseToExcel);

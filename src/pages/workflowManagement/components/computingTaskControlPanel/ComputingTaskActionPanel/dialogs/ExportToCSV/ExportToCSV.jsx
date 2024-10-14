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
} from "@hitachivantara/uikit-react-core";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import Checkbox from "@mui/material/Checkbox";
import Divider from "@mui/material/Divider";
import { DocCSV, Down } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import useExportToCSV from "./useExportToCSV";
import { EXCLUDE_FROM_EXPORT, PARAMETER, CTL_HARMONICS_TASKID} from "@core/constants";

const ExportToCSV = (props) => {
  const useStyles = makeStyles((theme) => ({
    dialogPopUp: {
      overflow: "hidden",
      "& .HvDialog-paper": {
        width: "600px",
        height: "600px",
      },
    },
    dialogAction: {
      margin: "0 20px",
      padding: "20px 0",
    },
    dialogBorder: {
      padding: "10px !important",
      borderTop: `10px solid ${theme.hv.palette.atmosphere.atmo1}`,
      borderBottom: `10px solid ${theme.hv.palette.atmosphere.atmo1}`,
    },
    dialogTitle: {
      paddingTop: "20px",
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
      margin: "10px 0 15px 0px",
      display: "flex",
      justifyContent: "space-between",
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
      padding: "5px 16px 5px 75px",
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
    },
    controlLabel: {
      marginRight: 0,
    },
  }));

  const {
    parameter,
    isSwitchClicked,
    handleSwitchClick,
    inputData,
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
    taskId
  } = useExportToCSV(props);

  const styling = useStyles();
  const { t } = useTranslation();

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
    return inputData?.map((group, id) => {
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
          id = {`group${id}`}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            className={`${styling.accordionContainer}`}
          >
            <HvGrid container spacing={0}>
              <HvGrid item md={12} lg={12} xl={12}>
                <HvTypography variant="highlightText">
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
                  />{" "}
                  {group?.displayName}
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
    return parameter?.map((group, id) => {
      let isChecked = getAllCheckboxValues(group);
      return (
        <Accordion
          className={styling.accordionHeader}
          classes={{ root: styling.accordionRoot }}
          defaultExpanded
          id = {`${"group"}${id}`}
        >
          <AccordionSummary
            expandIcon={<Down />}
            className={`${styling.accordionContainer}`}
          >
            <HvGrid container spacing={0}>
              <HvGrid item md={12} lg={12} xl={12}>
                <HvTypography variant="highlightText">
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
                  />{" "}
                  {group?.displayName}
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
        open={props.openDialog}
        className={styling.dialogPopUp}
        onClose={onDownloadCloseClick}
      >
        <HvDialogTitle customIcon={<DocCSV />} className={styling.dialogTitle}>
          <HvTypography variant="xxsTitle">{t("ExportToCSV")}</HvTypography>
        </HvDialogTitle>
        <Divider />

        <div className={styling.switchBtn} id="exportSwitch">
          <HvSwitch
            onClick={handleSwitchClick}
            defaultChecked
            isSwitchClicked={isSwitchClicked}
            id = "exportInputParameter"
          />
          <span className={styling.switchText}>{t("InputParameterText")}</span>
        </div>

        <HvDialogContent className={styling.dialogBorder}>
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
              {t("InputParameterLabel")}
            </div>
            {isSwitchClicked && (
              <div className={styling.showCheckbox}>
                {displaySelectAllCheckbox()}
              </div>
            )}
          </HvTypography>
          {isError ? (
            <HvWarningText isVisible={true}>
              {t("SELECTATLEASTONEPARAMETER")}
            </HvWarningText>
          ) : null}
          {getInputAccordion()}
          {!(CTL_HARMONICS_TASKID.includes(taskId)) ? (
          <HvTypography variant="xxsTitle" className={styling.outputParamLabel}>
            {t("OutputParameterLabel")}
          </HvTypography>) : null}
          {getOutputAccordion()} 
        </HvDialogContent>

        <HvDialogActions className={styling.dialogAction}>
          <HvButton id="cancel" category="ghost" onClick={onDownloadCloseClick}>
            {t("Cancel")}
          </HvButton>
          <HvButton
            id="Export"
            category="primary"
            onClick={onExportClick}
            startIcon={
              checkboxChecked === false && Object.keys(outputObjectLength).length ===0 ? null 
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
            {checkboxChecked === false && Object.keys(outputObjectLength).length ===0 ? t("Export")
             : 
             isLoading ? t("Exporting") : t("Export")}
          </HvButton>
        </HvDialogActions>
      </HvDialog>
    </>
  );
};

export default React.memo(ExportToCSV);

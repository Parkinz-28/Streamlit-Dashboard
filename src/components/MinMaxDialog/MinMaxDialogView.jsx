import React from 'react';
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Down } from "@hitachivantara/uikit-react-icons";
import {
  HvDialog,
  HvDialogActions,
  HvButton,
  HvDialogTitle,
  HvTypography,
  HvDialogContent,
  HvDropdown,
  HvGrid,
  HvCheckBox,
  HvTagsInput,
  HvPanel,
  HvSelectionList,
  HvWarningText,
  HvOverflowTooltip,
} from "@hitachivantara/uikit-react-core";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import { makeStyles } from "@mui/styles";

import { ICONS } from "@assets/icons/icons";
import useMinMaxDialog from "./useMinMaxDialog";
import { PARAMETER, COMPLEX, STRING } from "@core/constants";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import PropTypes from "prop-types";

const useStyles = makeStyles((theme) => ({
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
  dialogPopUp: {
    "& .HvDialog-paper": {
      width: "100%",
      maxHeight: "100%",
      minWidth: "50%",
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
    },
  },
  contentBox: {
    marginTop: "0px",
    overflowY: "scroll",
    height: "56vh",
    padding: '16px 0 0 0',
  },
  dialogSubTitle: {
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    marginBottom: "8px",
    letterSpacing: "0.36px",
  },
  dialogTitle: {
    flex: "none !important",
    padding: "20px 0 20px 0",
    margin: "0px 20px 0px 20px",
    borderBottom: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
  },
  dropDownContainer: {
    marginBottom: "8px",
  },
  dataAccordionTable: {
    padding: "0",
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
  },
  checkBoxContainer: {
    borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    padding: "5px 16px 5px 16px",
  },
  accordionRoot: {
    borderLeft: 0,
  },
  dialogTitlePara: {
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    letterSpacing: "0.36px",
    margin: "10px 0 15px 0",
    paddingLeft:"16px"
  },
  parameterEmpty: {
    fontSize: "10px",
    fontWeight: 700,
    lineHeight: "14px",
    color: "#CCCED0",
    letterSpacing: "0.36px",
    margin: "51px 0 20px 0",
  },
  levelDropDown: {
    paddingTop: "5px",
  },
  accordionHeader: {
    margin: "0 !important",
    padding: "0px 16px 16px 16px"
  },
  checkBox: {
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
  },
  tagsInput: {
    display: "block",
    height: "30px",
    "& .HvTagsInput-singleLine":{
      overflowX: "auto",
      overflowY: "hidden",
    },
    "& .HvTagsInput-singleLine::-webkit-scrollbar":{
      display: "none",
    },
  },
  inputTagContainer: {
    marginTop: "28px",
  },
  panelRoot: {
    padding: "0",
    maxHeight: "116px",
    minHeight: "50px",
    overflow: "auto",
    position: "relative",
    marginTop: "23px",
    zIndex: "9",
    width: "100%",
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
  },
  selectionListRoot: {
    width: "100%",
    "& .HvSelectionList-listbox": {
      paddingBottom: "0",
    },
  },
  tagCheckBox: {
    padding: "3px 0",
  },
  buttonsWrapper: {
    display: "flex",
    width: "98%",
    height: "inherit",
    justifyContent: "center",
    marginRight: "10px",
    alignItems: "center",
    flexFlow: "column",
  },
  dropDown: {
    height: "110px",
    paddingLeft: "16px",
    paddingRight: "16px"
  },
}));

const MinMaxDialogView = (props) => {
  const {
    onMinMaxCloseClick,
    task,
    handleTaskChange,
    handleSubTaskChange,
    openSubTask,
    selectSubTask,
    parameter,
    handleOpenDropDown,
    handleCloseDropDown,
    selectSubTaskChecked,
    onSubmit,
    handleSubmit,
    control,
    parseStatus,
    parseStatusMessage,
    setValue,
    taskSelected,
    parametercheckedChange,
    loading,
    openConfirmationDialog,
    setOpenConfirmationDialog,
    onConfirmationClick,
    outdatedPopup,
    tagsFocus,
    setTagsFocus
  } = useMinMaxDialog(props);

  const styling = useStyles();
  const { t } = useTranslation();
  const getCheckBoxAndParameter = (parameter) => {
    return (
      <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        className={styling.checkBoxContainer}
      >
        <Controller
          name="parameter"
          control={control}
          render={({ field: { name } }) => (
            <HvCheckBox
              name={name}
              label={parameter.displayName}
              checked={parameter.checked}
              value={parameter.displayName}
              onChange={(e) => {
                parametercheckedChange(e);
              }}
            />
          )}
        />
      </HvGrid>
    );
  };

  const getAccordion = () => {
    return parameter.map((group) => {
      return (
        <Accordion
          className={styling.accordionHeader}
          classes={{ root: styling.accordionRoot }}
          defaultExpanded
          onClick={handleCloseDropDown}
        >
          <AccordionSummary
            expandIcon={<Down />}
            className={styling.accordionContainer}
          >
            <HvGrid container spacing={0}>
              <HvGrid item md={12} lg={12} xl={12}>
                <HvTypography variant="highlightText">
                  {" "}
                  {group.displayName}
                </HvTypography>
              </HvGrid>
            </HvGrid>
          </AccordionSummary>
          <AccordionDetails className={styling.dataAccordionTable}>
            {Object.values(group)
              .sort((a, b) => a.order - b.order)
              .filter((e) => e.type === PARAMETER)
              .sort((a, b) => a.order - b.order)
              .map((parameter) => {
                if (
                  parameter?.value?.value_type !== COMPLEX &&
                  parameter?.value?.value_type !== STRING
                ) {
                  return getCheckBoxAndParameter(parameter);
                }
              })}
          </AccordionDetails>
        </Accordion>
      );
    });
  };

  return (
    <>
      <HvDialog
        disableBackdropClick
        id="MinMaxDialog"
        open={props.open}
        className={styling.dialogPopUp}
        onClose={onMinMaxCloseClick}
      >
        <HvDialogTitle
          id="min-max-title"
          className={styling.dialogTitle}
          customIcon={<img alt='' src={ICONS.BINDTITLE} />}
          onClick={handleCloseDropDown}
        >
          {t("SelectParameters")}
        </HvDialogTitle>
        <form
          onSubmit={handleSubmit(onSubmit)}
          mode="onBlur"
          autoComplete="off"
        >
          <HvDialogContent className={styling.contentBox}>
            <HvGrid container spacing={1} className={styling.dropDown}>
              <HvGrid item xs={4} className={styling.dropDownContainer} onClick={handleCloseDropDown}>
                <HvTypography
                  variant={"xxsTitle"}
                  className={styling.dialogSubTitle}
                >
                  {t("SourcesDatasetLabel")}
                </HvTypography>
                <Controller
                  name="taskFiled"
                  control={control}
                  render={({ field: { name } }) => (
                    <HvDropdown
                      name={name}
                      id="dropdownOperator"
                      aria-label="Single selection"
                      hasTooltips={true}
                      label={t("TaskExecutableLabel")}
                      values={task}
                      disablePortal={true}
                      status={parseStatus(name)}
                      statusMessage={parseStatusMessage(name)}
                      onChange={(e, item) => {
                        setValue(name, e ? e.id : "", { shouldValidate: true });
                        handleTaskChange(e, item, name);
                      }}
                    />
                  )}
                />
              </HvGrid>
              {taskSelected && (
                <HvGrid item xs={8} className={styling.inputTagContainer}>
                  <Controller
                    name="subTask"
                    control={control}
                    render={({ field: { name } }) => (
                      <HvTagsInput
                        name={name}
                        className={styling.tagsInput}
                        autoComplete="off"
                        id="SubTask-Selection"
                        label={t("Tasks")}
                        onFocus={()=>{
                          handleOpenDropDown();
                          setTagsFocus(true);
                        }}
                        onBlur={()=>setTagsFocus(false)}
                        onDelete={(e, value) => {
                          handleSubTaskChange(value.label);
                        }}
                        classes={{
                          suggestionsContainer: styling.suggestionsContainer,
                        }}
                        placeholder={t("SelectTaskLabel")}
                        status={(!tagsFocus)? parseStatus(name):""}
                        statusMessage={(!tagsFocus)? parseStatusMessage(name):""}
                        value={selectSubTaskChecked}
                      />
                    )}
                  />
                  {openSubTask && selectSubTask && selectSubTask.length > 0 && (
                    <HvPanel classes={{ root: styling.panelRoot }}>
                      <HvSelectionList
                        classes={{ root: styling.selectionListRoot }}
                        id="selectionList"
                      >
                        {selectSubTask &&
                          selectSubTask?.sort((a, b) =>
                          a.label.localeCompare(b.label, "en", {
                            numeric: true,
                          })
                        ).map((item, i) => (
                            <HvCheckBox
                              key={i}
                              label={
                                <HvOverflowTooltip
                                  data={item.label}
                                  placement="top"
                                />
                              }
                              value={item.label}
                              checked={item.selected}
                              className={styling.tagCheckBox}
                              onChange={(_evt, checked) =>
                                handleSubTaskChange(_evt.target.value)
                              }
                            />
                          ))}
                      </HvSelectionList>
                    </HvPanel>
                  )}
                </HvGrid>
              )}
            </HvGrid>
            <HvTypography
              variant={"xxsTitle"}
              className={styling.dialogTitlePara}
              onClick={handleCloseDropDown}
            >
              {t("Parameters")}
            </HvTypography>
            <HvWarningText
              isVisible={
                parseStatusMessage("parameter") &&
                selectSubTaskChecked.length > 0
                  ? true
                  : false
              }
            >
              {parseStatusMessage("parameter")}
            </HvWarningText>
            {selectSubTaskChecked &&
            !loading &&
            selectSubTaskChecked.length > 0 ? (
              getAccordion()
            ) : (
              <div className={styling.buttonsWrapper} onClick={handleCloseDropDown} role="button" tabIndex={0} onKeyDown={handleCloseDropDown}>
                <img alt='' src={ICONS.LIST} />
                <HvTypography
                  variant={"sectionTitle"}
                  component="p"
                  className={styling.parameterEmpty}
                >
                  {t("AddSourcetoselectParameters")}
                </HvTypography>
              </div>
            )}
          </HvDialogContent>
          <HvDialogActions onClick={handleCloseDropDown}>
            <HvButton id="cancel" category="ghost" onClick={onMinMaxCloseClick}>
              {t("Cancel")}
            </HvButton>
            <HvButton
              id="Submit"
              category="primary"
              type="submit"
              onClick={onSubmit}
              disabled={outdatedPopup}
            >
              {t("SubmitBtnLabel")}
            </HvButton>
          </HvDialogActions>
        </form>
      </HvDialog>
      {openConfirmationDialog && (
        <ConfirmationDialogView
          onConfirmation={onConfirmationClick}
          confirmationMsg={openConfirmationDialog}
          setConfirmationMsg={setOpenConfirmationDialog}
          messageId={t("OnCancelConfimationMessage")}
        />
      )}
    </>
  );
};

MinMaxDialogView.propTypes = {
  open: PropTypes.bool
};

export default React.memo(MinMaxDialogView);

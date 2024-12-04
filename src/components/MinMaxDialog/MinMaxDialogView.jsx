import React, { useMemo, useState } from 'react';
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Down, Info } from "@hitachivantara/uikit-react-icons";
import {
  HvDialog,
  HvDialogActions,
  HvDialogTitle,
  HvTypography,
  HvDialogContent,
  HvGrid,
  HvWarningText,
  HvButton,
  theme,
  HvInput,
  HvLoading,
  HvDropdown
} from "@hitachivantara/uikit-react-core";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import { css } from '@emotion/css';
import { ICONS } from "@assets/icons/icons";
import useMinMaxDialog from "./useMinMaxDialog";
import { PARAMETER } from "@core/constants";
import PropTypes from "prop-types";
import { HvButtonWrapper, HvDropdownWrapper, HvCheckBoxWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { applySearchOnGroups } from '@core/utilities/searchDataModelUtilities';

const styles = {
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
  dialogPopUp: css({
    "& .HvDialog-paper": {
      width: "100%",
      maxHeight: "100%",
      minWidth: "50%",
      borderRadius:"4px"
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
    },
  }),
  contentBox: css({
    marginTop: "0px",
    overflowY: "scroll",
    minHeight: '400px',
    maxHeight: '56vh',
    padding: '16px 0 0 0',
  }),
  dialogSubTitle: css({
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    marginBottom: "8px",
    letterSpacing: "0.36px",
  }),
  dialogTitle: css({
    flex: "none !important",
    padding: "20px",
    borderBottom: `3px solid ${theme.colors.atmo2}`
  }),
  dropDownContainer: css({
    paddingRight: "4px"
  }),
  dataAccordionTable: css({
    padding: "0",
    borderLeft: `1px solid ${theme.colors.atmo4}`,
    borderRight: `1px solid ${theme.colors.atmo4}`,
  }),
  checkBoxContainer: css({
    borderBottom: `1px solid ${theme.colors.atmo4}`,
    padding: "5px 16px 5px 16px",
  }),
  accordionRoot: css({
    borderLeft: 0,
  }),
  dialogTitlePara: css({
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    letterSpacing: "0.36px",
    paddingLeft: "16px"
  }),
  parameterEmpty: css({
    fontSize: "10px",
    fontWeight: 700,
    lineHeight: "14px",
    color: "#CCCED0",
    letterSpacing: "0.36px",
    margin: "20px 0px",
  }),
  levelDropDown: css({
    paddingTop: "5px",
  }),
  accordionHeader: css({
    margin: "0 !important",
    padding: "0px 16px 16px 16px",
    boxShadow: "none",
    '&:before':{
      height: '0px'
    }
  }),
  checkBox: css({
    borderTop: `1px solid ${theme.colors.atmo4}`,
  }),
  tagsInput: css({
    display: "block",
    height: "30px",
    "& .HvTagsInput-singleLine": {
      overflowX: "auto",
      overflowY: "hidden",
    },
    "& .HvTagsInput-singleLine::-webkit-scrollbar": {
      display: "none",
    },
  }),
  inputTagContainer: css({
    marginTop: "28px",
    paddingLeft: "4px !important"
  }),
  panelRoot: css({
    padding: "0",
    maxHeight: "116px",
    minHeight: "50px",
    overflow: "auto",
    position: "relative",
    marginTop: "23px",
    zIndex: "9",
    width: "100%",
    border: `1px solid ${theme.colors.atmo4}`,
  }),
  selectionListRoot: css({
    width: "100%",
    "& .HvSelectionList-listbox": {
      paddingBottom: "0",
    },
  }),
  tagCheckBox: css({
    padding: "3px 0",
  }),
  buttonsWrapper: css({
    display: "flex",
    width: "98%",
    height: "inherit",
    justifyContent: "center",
    marginRight: "10px",
    alignItems: "center",
    flexFlow: "column",
  }),
  dropDown: css({
    paddingLeft: "16px",
    paddingRight: "16px"
  }),
  searchBox:css({
    paddingRight: "16px",
    width: '200px',
    marginLeft: '8px'
  }),
  emptySearchResult:css({
    justifyContent: 'center',
    alignItems: 'center',
    width: 'inherit',
    margin: '0px 16px'
  }),
  emptySearchResultMessage:css({
    fontSize: '12px',
    fontWeight: 400,
    lineHeight: "18px",
    letterSpacing: "0.36px",
  }),
  infoIcon_mr_right16:css({
    marginRight: "10px",
  }),
  marginTopZero:css({
    marginTop: '0px'
  }),
  paddingTopZero:css({
    paddingTop: '0px !important'
  }),
  titleSearchSection:css({
    minHeight: '32px',
    alignItems: 'center',
    marginBottom:'8px',
    marginTop:'16px'
  }),
  paramTitleRightSection:css({
    display: 'flex',
    justifyContent: 'end'
  }),
  parameterErroMessageClass:css({
    padding: '0px 16px'
  }),
  loader: css({
    height: "100%",
  }),
};

const MinMaxDialogView = (props) => {
  const {
    onMinMaxCloseClick,
    task,
    handleTaskChange,
    onTaskInstanceChange,
    taskIntancesList,
    parameterGroups,
    selectedTaskInstances,
    onSubmit,
    handleSubmit,
    control,
    parseStatus,
    parseStatusMessage,
    setValue,
    taskSelected,
    parameterCheckboxChange,
    parameterLoading,
    isAllParameterSelected,
    isAllParameterCheckboxChange,
    taskLoading
  } = useMinMaxDialog(props);

  const appStyles = defaultAppStyles;
  const styling = styles;
  const { t } = useTranslation();

  const [searchText, setSearchText] = useState('');
  const filteredGroups = useMemo(() => {
    return applySearchOnGroups(parameterGroups, searchText)
  }, [parameterGroups, searchText]);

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
            <HvCheckBoxWrapper {...AccessData.selectParameters}
              accessType={AccessType.readOnly}
              name={name}
              label={parameter.displayName}
              checked={parameter.checked}
              value={parameter.displayName}
              onChange={(e) => {
                parameterCheckboxChange(parameter);
              }}
            />
          )}
        />
      </HvGrid>
    );
  };

  const getAccordion = () => {
    return filteredGroups.map((group) => {
      return (
        <Accordion
          className={styling.accordionHeader}
          classes={{ root: styling.accordionRoot }}
          defaultExpanded
        >
          <AccordionSummary
            expandIcon={<Down />}
            className={styling.accordionContainer}
          >
            <HvGrid container spacing={0}>
              <HvGrid item md={12} lg={12} xl={12}>
                <HvTypography variant="label">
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
                  return getCheckBoxAndParameter(parameter);
              })}
          </AccordionDetails>
        </Accordion>
      );
    });
  };

  return (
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
        customIcon={<img alt='' src={ICONS.PARAMETER_SMALL_ICON} />}
      >
        {t("SelectParameters")}
      </HvDialogTitle>
      <form
        onSubmit={handleSubmit(onSubmit)}
        mode="onBlur"
        autoComplete="off"
      >
        <HvDialogContent className={styling.contentBox}>
        {
          taskLoading ? (<HvLoading className={styling.loader} />) : (
            <>
              <HvGrid container spacing={1} className={styling.dropDown}>
                <HvGrid item xs={6} className={styling.dropDownContainer}>
                  <HvTypography
                    variant={"xxsTitle"}
                    className={styling.dialogSubTitle}
                  >
                    {t("Sources")}
                  </HvTypography>
                  <Controller
                    name="taskField"
                    control={control}
                    render={({ field: { name } }) => (
                      <HvDropdownWrapper {...AccessData.selectParameters}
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
                          setValue(name, e ? e.taskid : "", { shouldValidate: true });
                          handleTaskChange(e);
                          setSearchText('');
                        }}
                      />
                    )}
                  />
                </HvGrid>
                {
                  <HvGrid item xs={6} className={styling.inputTagContainer}>
                    <Controller
                      name="taskInstances"
                      control={control}
                      render={({ field: { name } }) => (
                        <HvDropdown
                        name={name}
                        id="SubTask-Selection"
                        aria-label="Single selection"
                        hasTooltips={true}
                        label={t("Tasks")}
                        values={taskIntancesList}
                        placeholder={t("SelectTaskLabel")}
                        status={parseStatus(name) }
                        statusMessage={parseStatusMessage(name)}
                        multiSelect
                        showSearch
                        onChange={(_evt) =>{
                          onTaskInstanceChange(_evt);
                          setSearchText('');
                        }}
                        disabled={!taskSelected}
                      />
                    )}
                    />
                  </HvGrid>
                }
              </HvGrid>

            <HvGrid container className={`${styling.marginTopZero} ${styling.titleSearchSection}`}>
                <HvGrid className={styling.paddingTopZero} item xs={5} sm={5} md={5} lg={5}>
                  <HvTypography
                    variant={"xxsTitle"}
                    className={styling.dialogTitlePara}
                    id="ParametersBtn"
                  >
                    {t("Parameters")}
                  </HvTypography>
                  </HvGrid>

                  <HvGrid item className={`${styling.paddingTopZero} ${styling.paramTitleRightSection}`} xs={7} sm={7} md={7} lg={7}>
                  <HvCheckBoxWrapper {...AccessData.selectParameters}
                    accessType={AccessType.readOnly}
                    label={t("SelectAllLabel")}
                    checked={isAllParameterSelected}
                    className={`${appStyles.parameterAllCheckbox}` }
                    disabled={!parameterGroups.length || !selectedTaskInstances.length}
                    indeterminate={isAllParameterSelected === null}
                    onChange={(e) => {
                      isAllParameterCheckboxChange(e);
                    }}
                    />
                    <HvInput
                        id="searchMMntModalParameter"
                        type="search"
                        value={searchText}
                        placeholder={t("Search")}
                        onChange={(e)=>{setSearchText(e.target.value || '')}}
                        inputProps={{ autoComplete: "off" }}
                        className={`${appStyles.inputDefaultStyle} ${styling.searchBox}` }
                        disabled={!selectedTaskInstances?.length || !parameterGroups?.length}
                      />
                </HvGrid>
              </HvGrid>

              {/* Search result not found message */ }
              {(!filteredGroups.length && searchText && selectedTaskInstances?.length > 0 &&
                (<HvGrid container className={`${styling.emptySearchResult}`}>
                  <Info className={styling.infoIcon_mr_right16} />
                  <HvTypography
                      variant={"xxsTitle"}
                      className={styling.emptySearchResultMessage}
                    >
                      {t("MMnTSearchEmptyMessage",{searchText})}
                    </HvTypography>

                </HvGrid>)
              )}

              <HvWarningText className={`${styling.parameterErroMessageClass}`}
                isVisible={
                  parseStatusMessage("parameter") &&
                    selectedTaskInstances.length > 0 && filteredGroups.length
                    ? true
                    : false
                }
              >
                {parseStatusMessage("parameter")}
              </HvWarningText>
              { parameterLoading && (<HvLoading className={styling.loader} />) }
              {
                selectedTaskInstances &&
                !parameterLoading &&
                selectedTaskInstances.length > 0 ? (
                getAccordion()
              ) : (
                <div className={styling.buttonsWrapper} role="button" tabIndex={0}>
                  <img alt='' src={ICONS.PARAMETER_LARGE_ICON} />
                  <HvTypography
                    variant={"sectionTitle"}
                    component="p"
                    className={styling.parameterEmpty}
                  >
                    {t("AddSourcetoselectParameters")}
                  </HvTypography>
                </div>
              )}
            </>
          )
        }

        </HvDialogContent>
        <HvDialogActions>
          <HvButton id="cancel" variant="secondaryGhost" onClick={onMinMaxCloseClick}>
            {t("Cancel")}
          </HvButton>
          <HvButtonWrapper {...AccessData.selectParameters}
            id="Submit"
            variant="primary"
            type="submit"
            onClick={onSubmit}
          >
            {t("SubmitBtnLabel")}
          </HvButtonWrapper>
        </HvDialogActions>
      </form>
    </HvDialog>
  );
};

MinMaxDialogView.propTypes = {
  open: PropTypes.bool
};

export default React.memo(MinMaxDialogView);

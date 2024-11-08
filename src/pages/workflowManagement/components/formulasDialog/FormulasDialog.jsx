import React from "react";
import PropTypes from "prop-types";
import {
  HvDialog,
  HvDialogActions,
  HvEmptyState,
  HvTooltip,
  HvOverflowTooltip,
  HvDialogContent,
  HvDialogTitle,
  HvGrid,
  HvTypography,
  HvLoading,
  HvSuggestions,
  HvButton,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { makeStyles, useTheme } from "@mui/styles";
import { Close, Add, Fail } from "@hitachivantara/uikit-react-icons";

import { ICONS } from "@assets/icons/icons";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import useFormulasDialog from "./useFormulasDialog";
import EmptyVariableInput from "./emptyVariableInput/EmptyVariableInput";
import DataBindingView from "@components/dataModel/dataBinding/DataBindingView";
import { taskExecutionStatus } from "@core/enums";
import {
  LIPL,
  SIPL,
  MAX_CHAR_BINDING_INPUT,
  FORMULA_VALUE_TOOLTIP,
  EMPTY_VAL,
  EMPTY_VALUE,
  CUSTOM,
  PIPE,
  COMMA,
  FLOAT,
  NULL_BINDING
} from "@core/constants";
import { resolveAlias } from "../vectorGenerator/vectorGeneratorUtil";
import EditDataBindingPopup from "@components/dataModel/dataBinding/EditDataBindingPopup";
import {
  replaceNulltoItalic
} from "@core/utilities/dataModelUtilities";
import { HvButtonWrapper, HvInputWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import { useSelector } from "react-redux";

const FormulasDialog = (props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const appStyles = defaultAppStyles();
  const { getControlPermission }=useControlPermissionService();
  const hasAccessPermission = getControlPermission(AccessData.formaulaBindingAccess.accessId);
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);


  const {
    formulaVariables,
    addVariableClickHandler,
    cancelClickHandler,
    removeVariableClickHandler,
    openDataBindingPopup,
    setOpenDataBindingPopup,
    sourceNodeName,
    setSourceNodeName,
    unitValue,
    setUnitValue,
    bindingItemData,
    setBindingItemData,
    clearAllClickHandler,
    updateVariableName,
    updateVariableVal,
    bindingIconClickHandler,
    selectedParameterName,
    submitClickHandler,
    boundDataCallBack,
    resolveBoundedPath,
    expressionSuggestion,
    variableSuggestions,
    expressionNameOnChangeHandler,
    variableNameOnBlurHandler,
    anchorEl,
    setAnchorEl,
    onEditBindingHandler,
    onDeleteBindingHandler,
    handleBindingRightClick,
    handleBindingNavigation,
    evaluateClickHandler,
    loadingPredefinedLiplSipl,
    isFormulaBinding,
    getVariableSuggestions,
    suggestedVariables,
    inputRef,
    showExpanded,
    handleSelectedVariableSelection,
    handleSelectedExpressionSelection,
    previousValueID,
    setShowExpanded,
    aliasesData,
    label,
    setIsFormulaBinding,
    selectedParameterFilter,
    getExpressionSuggestions,
    inputExpressionRef,
    showExpressionExpanded,
    setShowExpressionExpanded,
    presentExpressionIndex,
    predefinedLiplSiplData,
    tempExpressions,
    displayEdit,
    isViewerRole,
    showValues,
    isArchivedOrPublished,
    setSourceNodeId,
    sourceNodeId
  } = useFormulasDialog(props);

  const useStyles = makeStyles((theme) => ({
    dialogStyle: {
      "& .HvDialog-paper": {
        width: "100%",
        maxHeight: "100%",
        minWidth: "60%",
      },
      "& .HvDialog-closeButton": {
        minWidth: "auto",
      },
    },
    titleStyle: {
      height: 75,
      borderBottom: `2px solid ${theme.hv.palette.accent.acce9}`,
      marginBottom: 20,
      "& .HvTypography-xxsTitle": {
        fontSize: "24px",
        fontWeight: "500px",
      },
    },
    contentStyle: {
      height: 300,
      marginBottom: 5,
    },
    actionStyle: {
      height: 75,
      "& .HvDialogActions-root": {
        borderTop: "none",
      },
    },
    variableExpressionSplliter: {
      borderRight: `2px solid ${theme.hv.palette.accent.acce9}`,
    },
    expressionInputStyles: {
      display: "flex",
      alignItems: "center",
      padding: "5px 0px",
    },
    btnDisplayNone: {
      display: "none",
    },
    hasErrorStyle: {
      height: "20px",
      justifyContent: "flex-start",
      "& .HvEmptyState-messageContainer": {
        color: theme.hv.palette.accent.acce3,
      },
      "& .HvEmptyState-containerMessageOnly": {
        paddingTop: 5,
      },
    },
    hasExpressionErrorStyle: {
      height: "calc(100-10)",
      justifyContent: "flex-start",
      "& .HvEmptyState-messageContainer": {
        color: theme.hv.palette.accent.acce3,
      },
      "& .HvEmptyState-containerMessageOnly": {
        paddingTop: 5,
      },
    },
    bindingBtnStyle: {
      textDecoration: "none",
      height: 34,
      display: "flex",
      alignContent: "center",
      justifyContent: "center",
      flexWrap: "wrap",
      fontSize: "small",
      flex: "auto",
      background: theme.hv.palette.semantic.sema7,
    },
    iconStyles: {
      padding: "8px 0px 0px 3px",
    },
    expressionNameStyles: {
      height: "34px",
      textDecoration: "none",
      fontSize: "12px",
      textAlign: "left",
      paddingTop: "8px",
      paddingRight: "12px",
      fontWeight: "normal",
      color: theme.hv.palette.accent.acce1,
    },
    variableInputStyles: {
      display: "flex",
      padding: "5px 0px",
    },
    bindingIconStyles: {
      display: "flex",
      justifyContent: "center",
      height: "34px",
    },
    bindingTextStyles: {
      background: theme.hv.palette.semantic.sema7,
      height: "34px",
      textDecoration: "none",
      fontSize: "small",
      textAlign: "right",
      paddingTop: "8px",
      paddingRight: "12px",
    },
    bindingFontStyle: {
      fontWeight: "bold",
      color: theme.hv.palette.atmosphere.atmo5,
      paddingLeft: 20,
      textAlign: "center",
    },

    expressionTextBoxStyles: {
      height: "34px",
      textDecoration: "none",
      fontSize: "small",
      textAlign: "center",
      paddingTop: "8px",
      paddingRight: "3px",
      backgroundColor: theme.hv.palette.accent.acce7,
    },
    variableSectionStyles: {
      height: "230px",
      overflowX: "hidden",
    },
    actionBarStyles: {
      display: "flex",
      justifyContent: "flex-end",
    },
    buttonTextStyles: {
      color: theme.hv.palette.accent.acce8,
    },
    variableInputBoxStyles: {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
      },
      "& .HvSuggestions-list": {
        padding: "0px",
        maxHeight: "200px",
        overflow: "auto",
      },
      "& .HvBaseInput-input": {
        textAlign: "left",
      },
      paddingRight: "5px",
    },
    variableValueBoxStyles: {
      "& .HvBaseInput-inputRoot": {
        height: 34,
        borderLeft: "transparent",
        borderTopLeftRadius: "0%",
        borderBottomLeftRadius: "0%",
      },
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
      },
      "& .HvSuggestions-list": {
        padding: "0px",
        maxHeight: "200px",
        overflow: "auto",
      },
      "& .HvBaseInput-input": {
        textAlign: "right",
      },
    },
    variableAndExpressionLabelStyles: {
      fontSize: "16px",
      fontWeight: "400px",
    },
    bindingButtonShadowStyles: {
      boxShadow: "none",
    },
    buttonStyles: {
      border: `1px solid ${theme.hv.palette.accent.acce6}`,
      borderRadius: "2px",
    },
    loaderStyles: {
      height: 300,
      display: "flex",
      justifyContent: "center",
    },
    suggestInput: {
      "& .HvSuggestions-popper": {
        position: "absolute !important",
        left: "1px !important",
      },
      "& .HvSuggestions-list": {
        maxHeight: "180px",
        overflowY: "auto",
        width: "97%",
        padding: "5px",
        marginTop: "5px"
      },
      "& li": {
        padding: "0 10px 0 5px",
      },
    },
    bindingButtonStyle: {
      borderRadius: "2px",
      borderBottomRightRadius:"0%",
      borderTopRightRadius:"0%",
      border: `1px solid ${theme.hv.palette.atmosphere.atom4}`,
      borderRight:"transparent",
    }
  }));
  const classes = useStyles();

  const displayVariableInput = () => {
    const formulaVariablesNames = formulaVariables.map((v) => v.name);
    const filteredSuggestions = suggestedVariables.filter(
      (variable) => !formulaVariablesNames.includes(variable)
    ).filter(v => v !== null);

    return (
      formulaVariables &&
      formulaVariables?.map((e, index) => {
        const isBinding = e?.isBinding || false;
        return (
          <>
            <HvGrid
              container
              spacing={0}
              key={e.order}
              className={classes.variableInputStyles}
            >
              <HvGrid item xs={7} md={7}>
                <HvTooltip
                  title={
                    (e?.name !== null || e?.name !== "") &&
                      e?.name?.toString().trim().length <
                      MAX_CHAR_BINDING_INPUT ? (
                      ""
                    ) : (
                      <HvTypography>{e?.name}</HvTypography>
                    )
                  }
                >
                  <div>
                    <HvInputWrapper {...AccessData.formaulaBindingAccess} accessType={AccessType.readOnly} andAccess={ isPublished || props.currentNodeStatus === taskExecutionStatus.Success || props.currentNodeStatus === taskExecutionStatus.Failed }
                      id="formula-variable"
                      value={e.name}
                      onChange={(e, val) => updateVariableName(val, index)}
                      className={`${appStyles.inputDefaultStyle} ${classes.variableInputBoxStyles}`}
                      onBlur={(e, val) => {
                        if (!isViewerRole && !isArchivedOrPublished && props.currentNodeStatus !== taskExecutionStatus.Success) {
                          variableNameOnBlurHandler(val, index)
                        }
                      }}
                      style={{
                        borderColor: e.errors
                          ? theme.hv.palette.accent.acce3
                          : "",
                      }}
                      suggestionListCallback={(val) => variableSuggestions(val)}
                      disableClear
                      inputProps={{ autoComplete: "off" }}
                      onClick={(e, val) => getVariableSuggestions(val, index)}
                    ></HvInputWrapper>
                    <HvSuggestions
                      className={classes.suggestInput}
                      expanded={
                        showExpanded &&
                        previousValueID === index &&
                        e.name?.length === 0 &&
                        filteredSuggestions?.length !== 0
                      }
                      anchorEl={inputRef?.current?.parentElement}
                      onClose={() => setShowExpanded(false)}
                      onSuggestionSelected={(e, val) =>
                        handleSelectedVariableSelection(val, index)
                      }
                      suggestionValues={filteredSuggestions
                        ?.map((e, index) => ({ id: index + 1, label: e }))
                        .sort((a, b) => a.label.localeCompare(b.label))}
                    />
                  </div>
                </HvTooltip>
              </HvGrid>
              <HvGrid item xs={1} md={1} className={classes.bindingIconStyles}>
                {isBinding ? (
                  <HvTooltip
                    className={`${classes.bindingBtnStyle}`}
                    title={
                      <HvTypography
                        dangerouslySetInnerHTML={{
                          __html: (
                            replaceNulltoItalic(resolveBoundedPath(e.value))
                          ),
                        }}
                      />
                    }
                  >
                    <HvTypography
                      id="formula-binded"
                      variant="link"
                      onContextMenu={(evt) => {
                        if (
                          props.currentNodeStatus !==
                          taskExecutionStatus.Success &&
                          props.currentNodeStatus !== taskExecutionStatus.Failed
                          && !isViewerRole && !isArchivedOrPublished
                        ) {
                          handleBindingRightClick(evt, e, index);
                        }
                      }}
                      onClick={() => {
                        handleBindingNavigation(index, e);
                      }}
                    >
                      <img alt="binded-value" src={ICONS.AMPERSAND} />
                    </HvTypography>
                  </HvTooltip>
                ) : (
                  <div className={classes.bindingButtonStyle}>
                    <HvButtonWrapper {...AccessData.formaulaBindingAccess} accessType={AccessType.enablement} andAccess={isPublished || e.errors || props.currentNodeStatus === taskExecutionStatus.Success || props.currentNodeStatus === taskExecutionStatus.Failed}
                      category="ghost"
                      icon
                      onClick={() => bindingIconClickHandler(e)}
                      focusVisibleClassName={appStyles.bindingButtonShadowStyles}
                      id="formula-unbinded"
                    >
                      <img alt="" src={ICONS.BIND} />
                    </HvButtonWrapper>
                  </div>
                )}
              </HvGrid>
              <HvGrid item xs={3} md={3}>
                {isBinding ? (
                  <HvTypography
                    variant="link"
                    className={`${classes.bindingTextStyles} ${resolveAlias(e.value, aliasesData,true) ===
                      EMPTY_VAL
                      ? classes.bindingFontStyle
                      : ""
                      }`}
                  >
                    <HvOverflowTooltip
                      data={
                        resolveAlias(e.value, aliasesData,true) ===
                        EMPTY_VAL
                          ? EMPTY_VAL
                          : resolveAlias(e.value, aliasesData)
                      }
                    />
                  </HvTypography>
                ) : (
                  <HvTooltip
                    title={
                      (e?.value !== null || e?.value !== "") &&
                        e?.value?.toString().trim().length <
                        FORMULA_VALUE_TOOLTIP ? (
                        ""
                      ) : e?.value !== null ? 
                      (
                        <HvTypography>{e?.value}</HvTypography>
                      )
                      : ''
                    }
                  >
                    <div>
                        <HvInputWrapper {...AccessData.formaulaBindingAccess} accessType={AccessType.readOnly}
                          andAccess={props.currentNodeStatus === taskExecutionStatus.Success || props.currentNodeStatus === taskExecutionStatus.Failed || isPublished}
                          id="formula-binded-value"
                          className={`${appStyles.inputDefaultStyle} ${classes.variableValueBoxStyles}`}
                          value={e.value}
                          disabled={e.errors}
                          onChange={(e) => {
                            updateVariableVal(e?.target?.value.trim(), index);
                          }}
                          disableClear
                          inputProps={{ autoComplete: "off" }}
                        ></HvInputWrapper>
                    </div>
                  </HvTooltip>
                )}
              </HvGrid>
              <HvGrid item xs={1} md={1} className={classes.bindingIconStyles}>
                <HvButtonWrapper {...AccessData.formaulaBindingAccess} accessType={AccessType.enablement} andAccess={props.currentNodeStatus === taskExecutionStatus.Success || props.currentNodeStatus === taskExecutionStatus.Failed || isPublished}
                  id="remove-variable-btn"
                  icon
                  variant="secondaryGhost"
                  onClick={() => removeVariableClickHandler(index)}
                >
                  <Close />
                </HvButtonWrapper>
              </HvGrid>
            </HvGrid>
            {e.errors && (
              <HvEmptyState
                className={classes.hasErrorStyle}
                message={e.errors}
                icon={<Fail color={theme.hv.palette.accent.acce3} />}
              />
            )}
          </>
        );
      })
    );
  };

  const checkTitleLength = (length) => {
    return (length > MAX_CHAR_BINDING_INPUT);
  }
  const checkIsValueAndErrorNull = (data) => {
    return (data?.value === null && data?.errors === null);
  }
  const siplAndLiplDisplay = (data, key) => {
    const predefinedListFromDB =
    predefinedLiplSiplData?.predefined_expression?.find(
      (e) => e.param_name === key
    );
  const modifiedPredefinedList = predefinedListFromDB?.expression_val?.map(
    (e) => {
      if (e !== CUSTOM) return { name: e.replaceAll(PIPE, COMMA) };
    }
  ) || [];
  const availableFormulaVariables = formulaVariables.filter((e) => e?.errors === "" && e?.name !== "")
  const formulaExpressions = [...modifiedPredefinedList, ...availableFormulaVariables]
  .filter(v=> v !== null && v !== undefined)
  .map((e, index) => ({ id: index + 1, label: e.name, value: e.name}))

  const isReadOnly = isViewerRole || isArchivedOrPublished ||
  props.currentNodeStatus === taskExecutionStatus.Success ||
  props.currentNodeStatus === taskExecutionStatus.Failed

  const checkIsNullOrUndefined = tempExpressions[key]?.formula === null || tempExpressions[key]?.formula === undefined;

    return (
      <div>
        <HvGrid container id={key} spacing={0} style={{ paddingTop: 10 }}>
          <HvGrid item xs={1} md={1}>
            <HvTypography
              variant="link"
              className={classes.expressionNameStyles}
            >
              {key}
            </HvTypography>
          </HvGrid>
          <HvGrid item xs={6} md={6}>
            <HvTooltip
              title={
                checkTitleLength(data[key]?.formula?.toString().trim().length)
                   ? (
                  <HvTypography>{data[key]?.formula}</HvTypography>
                ) : ""
              }
              placement="right"
            >
              <div>
                <HvInputWrapper {...AccessData.formaulaBindingAccess} accessType={AccessType.readOnly}
                  andAccess={isReadOnly}
                  id={"formula-expression-"+key}
                  value={checkIsNullOrUndefined ? EMPTY_VALUE : tempExpressions[key]?.formula}
                  className={`${appStyles.inputDefaultStyle} ${classes.variableInputBoxStyles}`}
                  onChange={(e, name) =>
                    expressionNameOnChangeHandler(e, name, key)
                  }
                  suggestionListCallback={(val) =>{
                    if(!hasAccessPermission) return []; 
                    return expressionSuggestion(val, key)
                  }
                  }
                  onClick={(e,val)=>{ getExpressionSuggestions(val,key)}}
                  disableClear
                  inputProps={{ autoComplete: "off" }}
                ></HvInputWrapper>
                 {hasAccessPermission && (<HvSuggestions
                      className={classes.suggestInput}
                      expanded={
                        showExpressionExpanded &&
                        presentExpressionIndex === key 
                        && formulaExpressions?.length !== 0
                        && !isReadOnly
                      }
                      anchorEl={inputExpressionRef?.current?.parentElement}
                      onClose={() => setShowExpressionExpanded(false)}
                      onSuggestionSelected={(e, val) =>{
                        handleSelectedExpressionSelection(val.label, key)}
                      }
                      suggestionValues={
                        formulaExpressions
                      }
                    />)
                  }
              </div>
            </HvTooltip>
          </HvGrid>
          <HvGrid
            item
            xs={1}
            className={classes.bindingIconStyles}
            style={{
              backgroundColor: `${showValues(key)
                ? theme.hv.palette.semantic.sema7
                : theme.hv.palette.accent.acce7
                }`,
            }}
          >
            <HvButtonWrapper {...AccessData.formaulaBindingAccess} accessType={AccessType.enablement} icon disabled>
              {showValues(key) ? (
                <img alt="" src={ICONS.FORMULAICONEXECUTED} />
              ) : (
                <img alt="" src={ICONS.FORMULAICON} />
              )}
            </HvButtonWrapper>
          </HvGrid>
          <HvGrid item xs={3}>
            {showValues(key) ? (
              <HvTypography
                variant="link"
                className={`${classes.bindingTextStyles} ${tempExpressions[key]?.value === EMPTY_VAL || tempExpressions[key]?.value === null ? classes.bindingFontStyle : ""
                  }`}
              >
                <HvOverflowTooltip data={tempExpressions[key]?.value == null ? EMPTY_VAL : tempExpressions[key]?.value} />
              </HvTypography>
            ) : (
              <HvTypography
                variant="link"
                className={classes.expressionTextBoxStyles}
              ></HvTypography>
            )}
          </HvGrid>
          <HvGrid xs={1} className={classes.iconStyles}>
            {
                (checkIsValueAndErrorNull(tempExpressions[key]) ? (
                <></>
              ) : tempExpressions[key]?.errors?.length > 0 && tempExpressions[key]?.errors !== NULL_BINDING ? (
                <img alt="" src={ICONS.ERRORICON} />
              ) : Object.keys(tempExpressions[key]).length > 0 && tempExpressions[key]?.value !== null && tempExpressions[key]?.value !== undefined &&(
                <img alt="" src={ICONS.CORRECTICON} />
              ))}
          </HvGrid>
        </HvGrid>
        <HvGrid>
          {tempExpressions[key]?.errors !== null && tempExpressions[key]?.errors?.length > 0 && tempExpressions[key]?.errors !== NULL_BINDING && (
            <HvEmptyState
              className={classes.hasExpressionErrorStyle}
              message={tempExpressions[key]?.errors}
              icon={<Fail color={theme.hv.palette.accent.acce3} />}
            />
          )}
        </HvGrid>
      </div>
    );
  };

  return (
    <>
      <HvDialog
        open={props.showFormulaDialog}
        className={`${appStyles.dialogHeight} ${classes.dialogStyle}`}
        onClose={cancelClickHandler}
        disableBackdropClick
        id="cross-btn-formula"
      >
        <HvDialogTitle
          id="formula-dialog-title"
          customIcon={<img alt="" src={ICONS.FORMULAICON} />}
          className={classes.titleStyle}
        >
          {`${t("Formulas")}`}
        </HvDialogTitle>
        <HvDialogContent className={classes.contentStyle}>
          {!loadingPredefinedLiplSipl ? (
            <HvGrid container>
              <HvGrid
                item
                xs={6}
                className={classes.variableExpressionSplliter}
              >
                <HvTypography
                  className={classes.variableAndExpressionLabelStyles}
                >
                  {t("Variables")}
                </HvTypography>
                {formulaVariables.length > 0 ? (
                  <div>
                    <div className={classes.variableSectionStyles} id = "autoscroll">
                      {displayVariableInput()}
                    </div>
                    <div>
                      <HvButtonWrapper {...AccessData.formaulaBindingAccess} accessType={AccessType.enablement} andAccess = {isPublished}
                        startIcon={<Add />}
                        variant="secondary"
                        className={
                          isArchivedOrPublished || isViewerRole || props.currentNodeStatus ===
                            taskExecutionStatus.Success ||
                            props.currentNodeStatus === taskExecutionStatus.Failed
                            ? classes.btnDisplayNone
                            : ""
                        }
                        onClick={addVariableClickHandler}
                        id="add-variable-btn"
                      >
                        <HvTypography
                          variant="body"
                          className={classes.buttonTextStyles}
                        >
                          {`${t("AddVariable")}`}
                        </HvTypography>
                      </HvButtonWrapper>
                    </div>
                  </div>
                ) : (
                  <EmptyVariableInput
                    addVariableClickHandler={addVariableClickHandler}
                    isProjectArchived={isArchivedOrPublished}
                    currentNodeStatus={props.currentNodeStatus}
                  />
                )}
              </HvGrid>
              <HvGrid item xs={6}>
                <HvTypography
                  className={classes.variableAndExpressionLabelStyles}
                >
                  {t("Expressions")}
                </HvTypography>
                <div>
                  {siplAndLiplDisplay(tempExpressions, SIPL)}
                  {siplAndLiplDisplay(tempExpressions, LIPL)}
                </div>
              </HvGrid>
            </HvGrid>
          ) : (
            <div className={classes.loaderStyles}>
              <HvLoading></HvLoading>
            </div>
          )}
        </HvDialogContent>
        <HvDialogActions className={classes.actionStyle}>
          <HvGrid container>
            <HvGrid item xs={6}>
              <HvButtonWrapper {...AccessData.formaulaBindingAccess} andAccess={loadingPredefinedLiplSipl || isPublished}
                id="clear-all-btn"
                variant="secondary"
                startIcon={<Close />}
                className={
                  isArchivedOrPublished || isViewerRole || props.currentNodeStatus === taskExecutionStatus.Success ||
                    props.currentNodeStatus === taskExecutionStatus.Failed
                    ? classes.btnDisplayNone
                    : ""
                }
                onClick={clearAllClickHandler}
              >
                {t("ClearAll")}
              </HvButtonWrapper>
            </HvGrid>
            <HvGrid item xs={6} className={classes.actionBarStyles} gap="10px">
              <HvButton 
                id="cancel-formula-btn"
                variant="secondary"
                onClick={cancelClickHandler}
              >
                {t("CancelBtnLabel")}
              </HvButton>
              <HvButtonWrapper {...AccessData.formaulaBindingAccess} accessType={AccessType.enablement} andAccess={loadingPredefinedLiplSipl}
                variant="secondary"
                onClick={evaluateClickHandler}
                className={
                  isArchivedOrPublished || isViewerRole || props.currentNodeStatus === taskExecutionStatus.Success ||
                    props.currentNodeStatus === taskExecutionStatus.Failed
                    ? classes.btnDisplayNone
                    : classes.buttonStyles
                }
                id="evaluate-btn"
              >
                <HvTypography
                  variant="body"
                  className={classes.buttonTextStyles}
                  id="autoscroll"
                >
                  {t("EvaluateBtnLabel")}
                </HvTypography>
              </HvButtonWrapper>
              <HvButtonWrapper {...AccessData.formaulaBindingAccess} accessType={AccessType.enablement} andAccess={loadingPredefinedLiplSipl || isPublished}
                className={
                  isArchivedOrPublished || isViewerRole || props.currentNodeStatus === taskExecutionStatus.Success ||
                    props.currentNodeStatus === taskExecutionStatus.Failed
                    ? classes.btnDisplayNone
                    : ""
                }
                id="insert-values-btn"
                onClick={submitClickHandler}
              >
                {t("InsertValuesBtnLabel")}
              </HvButtonWrapper>
            </HvGrid>
          </HvGrid>
        </HvDialogActions>
      </HvDialog>
      {openDataBindingPopup && (
        <DataBindingView
          setSourceNodeId={setSourceNodeId}
          sourceNodeId={sourceNodeId}
          openDataBindingDialog={openDataBindingPopup}
          setOpenDataBindingDialog={setOpenDataBindingPopup}
          unitValue={unitValue}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          title={selectedParameterName}
          parameterFilter={selectedParameterFilter}
          taskLabel={label}
          boundDataCallBack={boundDataCallBack}
          parameterSelectionRule={isFormulaBinding}
          formulaBinding={true}
          aliasesData={aliasesData}
          setIsFormulaBinding={setIsFormulaBinding}
          valueType={FLOAT}
        />
      )}
      <EditDataBindingPopup
        displayEdit={displayEdit}
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        onEdit={onEditBindingHandler}
        onDelete={onDeleteBindingHandler}
      />
    </>
  );
};

FormulasDialog.propTypes = {
  currentNodeStatus: PropTypes.bool
};

FormulasDialog.defaultProps = {
  currentNodeStatus: false,
};

export default React.memo(FormulasDialog);

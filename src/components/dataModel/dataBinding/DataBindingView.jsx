import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
  HvTypography,
  HvFormElement,
  HvLabel,
  HvSuggestions,
  HvGrid,
  HvInput,
  HvDropdown,
  HvEmptyState,
  HvTooltip,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import useDataBinding from "./useDataBinding";
import { makeStyles } from "@mui/styles";
import { ICONS } from "../../../assets/icons/icons";
import { defaultAppStyles } from "../../../core/themes/defaultAppStyles";
import { Controller } from "react-hook-form";
import {
  BIND_TASK,
  BIND_PARAM,
  BIND_VALUE,
  EMPTY_VAL,
  MAX_CHAR_BINDING_INPUT,
  FLOAT,
} from "../../../core/constants";
import parser from "html-react-parser";
import SnackBarView from "../../snackBar/SnackBarView";
import { INFINITY } from "../../../core/constants";

const useStyles = makeStyles((theme) => ({
  dialogStyle: {
    "& .HvDialog-paper:not(.fullscreen)": {
      width: 640,
    },
  },
  titleStyle: {
    height: 75,
    borderBottom: "3px solid #F0F0F0",
    marginBottom: 20,
  },
  contentStyle: {
    height: 310,
    paddingBottom: 85,
  },
  dropDownStyle: {
    "& .HvSuggestions-popper": {
      position: "relative",
    },
    "& .HvBaseDropdown-selection": {
      height: 32,
    },
  },
  suggestionTaskStyle: {
    "& .HvSuggestions-root": {
      position: "absolute",
      width: "60%",
      boxShadow: "0 2px 12px rgb(65 65 65 / 12 %)",
      padding: 5,
      marginTop: 4,
    },
    "& .HvSuggestions-list": {
      padding: 0,
      overflowY: "scroll",
      maxHeight: 210,
    },
  },
  suggestionParamStyle: {
    "& .HvSuggestions-root": {
      position: "absolute",
      width: "60%",
      boxShadow: "0 2px 12px rgb(65 65 65 / 12 %)",
      padding: 5,
      marginTop: 4,
    },
    "& .HvSuggestions-list": {
      padding: 0,
      overflowY: "scroll",
      maxHeight: 210,
    },
  },
  actionStyle: {
    height: 75,
    "& .HvDialogActions-root": {
      borderTop: "none",
    },
  },
  unitConversionStyle: {
    display: "flex",
    marginBottom: 10,
  },
  targetValueStyle: {
    color: theme.hv.palette.semantic.sema3,
    display: "flex",
    gap: 5,
    "& .HvTypography-normalText": {
      color: theme.hv.palette.accent.acce3,
    },
  },
  targetValueDailogStyle: {
    "& .HvBaseInput-inputRoot": {
      backgroundColor: `${theme.hv.palette.semantic.sema7}`,
    },
    "& .HvBaseInput-input": {
      color: `${theme.hv.palette.atmosphere.atmo5}`,
    },
  },
  emptyTaskSuggestionStyle: {
    "& .HvEmptyState-containerMessageOnly": {
      marginTop: 8,
      marginRight: 25,
      gap: 8,
      alignItems: "flex-start",
    },
    "& .HvTypography-normalText": {
      color: theme.hv.palette.accent.acce3,
    },
  },
  emptyParamSuggestionStyle: {
    "& .HvEmptyState-containerMessageOnly": {
      marginTop: 8,
      marginLeft: 8,
      gap: 8,
      alignItems: "flex-start",
    },
    "& .HvTypography-normalText": {
      color: theme.hv.palette.accent.acce3,
    },
  },
  warningMsgPosition: {
    display: "flex",
    flexDirection: "column",
    marginTop: 30,
    gap: 5,
  },
  dataList: {
    "& ul": {
      "& li": {
        "& span": {
          padding: 2,
          background: theme.hv.palette.accent.acce2,
          marginRight: 8,
        },
        "& strong": {
          padding: 2,
          background: theme.hv.palette.atmosphere.atmo2,
          marginRight: 8,
        },
      },
    },
  },
  parameterList: {
    "& ul": {
      "& li": {
        "& div": {
          opacity: "0.5",
        },
      },
    },
  },
}));

const DataBindingView = (props) => {
  const { t } = useTranslation();
  const classes = useStyles();
  const appStyles = defaultAppStyles();
  const {
    handleTaskChange,
    handleSelection,
    open,
    suggestionList,
    taskValue,
    paramValue,
    openParam,
    inputRef,
    setOpen,
    inputParamRef,
    handleParamChange,
    handleParamSelection,
    suggestionParamList,
    setOpenParam,
    handleClose,
    handleSubmit,
    parseStatusMessage,
    parseStatus,
    setUnitTargetValue,
    unitTargetValue,
    setOperator,
    onSubmit,
    control,
    setValue,
    targetValue,
    sourceTargetUnit,
    operatorList,
    handleSnackClose,
    openSnack,
    variant,
    snackMessage,
    setTargetUnit,
    invalidTaskName,
    setInvalidTaskName,
    invalidParameter,
    parameterValidation,
  } = useDataBinding(props);

  const values = suggestionList.map((data) => ({
    id: String(data.id),
    label:
      data.status === "Success"
        ? parser(`<span></span>${data.label}`)
        : parser(`<strong></strong>${data.label}`),
    taskId: data.taskId,
  }));

  const paramValues = suggestionParamList.map((i, id) => ({
    id: String(id),
    label: i.value_type == FLOAT ? i.label : parser(`<div>${i.label}</div>`),
    VALUETYPE: i.value_type,
  }));

  return (
    <HvDialog
      open={props.openDataBindingDialog}
      onClose={handleClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      disableBackdropClick
      className={`${appStyles.dialogHeight} ${classes.dialogStyle}`}
    >
      <HvDialogTitle
        id="data-binding-title"
        customIcon={<img src={ICONS.BINDTITLE} />}
        className={classes.titleStyle}
      >
        {`${t("BindingTitle")}${props.title}`}
      </HvDialogTitle>
      <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
        <HvDialogContent className={classes.contentStyle}>
          <div className={classes.unitConversionStyle}>
            <HvTypography variant="xxsTitle" style={{ flexGrow: 3 }}>
              {t("Source")}
            </HvTypography>
            <HvTypography variant="xxsTitle" style={{ flexGrow: 2 }}>
              {t("Target")}
            </HvTypography>
          </div>
          <HvGrid container spacing={1}>
            <HvGrid item xs={7}>
              <HvGrid container spacing={1}>
                <HvGrid item xs={6}>
                  <HvFormElement className={classes.suggestionTaskStyle}>
                    <HvLabel id="taskLabel" label={t("TaskMandatory")}>
                      <HvTooltip
                        title={
                          taskValue?.toString()?.length >
                          MAX_CHAR_BINDING_INPUT ? (
                            <HvTypography> {taskValue} </HvTypography>
                          ) : (
                            ""
                          )
                        }
                      >
                        <div>
                          <Controller
                            name={BIND_TASK}
                            control={control}
                            render={({ field: { name } }) => (
                              <HvInput
                                id="task"
                                name={name}
                                value={taskValue}
                                inputRef={inputRef}
                                placeholder={t("Task")}
                                onChange={(e, val) => {
                                  let taskName = values.find((item) => {
                                    return (
                                      item.label[1].toString().trim() ===
                                      val.toString().trim()
                                    );
                                  });
                                  if (
                                    taskName &&
                                    taskName.label[1].toString().trim() ===
                                      val.toString().trim()
                                  ) {
                                    setInvalidTaskName(false);
                                  } else {
                                    setInvalidTaskName(true);
                                  }
                                  handleTaskChange(e, val);
                                }}
                                className={appStyles.inputDefaultStyle}
                                status={parseStatus(name)}
                                statusMessage={parseStatusMessage(name)}
                                autoComplete="off"
                                onBlur={(evt, value) => {
                                  setValue(name, value, {
                                    shouldValidate: true,
                                  });
                                }}
                              />
                            )}
                          />
                        </div>
                      </HvTooltip>
                      <HvSuggestions
                        expanded={open}
                        classes={{ list: classes.dataList }}
                        anchorEl={inputRef.current?.parentElement}
                        onClose={() => setOpen(false)}
                        onSuggestionSelected={handleSelection}
                        suggestionValues={values}
                      />
                      {((values.length === 0 && taskValue !== "") ||
                        (values.length > 0 &&
                          taskValue !== "" &&
                          invalidTaskName)) && (
                        <div className={classes.emptyTaskSuggestionStyle}>
                          <HvEmptyState
                            message={t("InvalidTaskMessage")}
                            icon={<img src={ICONS.INFORMATION} />}
                          />
                        </div>
                      )}
                    </HvLabel>
                  </HvFormElement>
                </HvGrid>
                <HvGrid item xs={6}>
                  <HvFormElement className={classes.suggestionParamStyle}>
                    <HvLabel
                      id="parameterLabel"
                      label={t("ParameterMandatory")}
                    >
                      <HvTooltip
                        title={
                          paramValue?.toString()?.length >
                          MAX_CHAR_BINDING_INPUT ? (
                            <HvTypography> {paramValue} </HvTypography>
                          ) : (
                            ""
                          )
                        }
                      >
                        <div>
                          <Controller
                            name={BIND_PARAM}
                            control={control}
                            render={({ field: { name } }) => (
                              <HvInput
                                id="parameter"
                                name={name}
                                value={paramValue}
                                inputRef={inputParamRef}
                                placeholder={t("Parameter")}
                                onChange={(e, val) => {
                                  parameterValidation(e, paramValues, val);
                                }}
                                className={appStyles.inputDefaultStyle}
                                status={parseStatus(name)}
                                autoComplete="off"
                                statusMessage={parseStatusMessage(name)}
                                onBlur={(evt, value) => {
                                  setValue(name, value, {
                                    shouldValidate: true,
                                  });
                                }}
                              />
                            )}
                          />
                        </div>
                      </HvTooltip>
                      <HvSuggestions
                        expanded={openParam}
                        classes={{ list: classes.parameterList }}
                        anchorEl={inputParamRef.current?.parentElement}
                        onClose={() => setOpenParam(false)}
                        onSuggestionSelected={handleParamSelection}
                        suggestionValues={paramValues}
                      />
                      {paramValue !== "" && invalidParameter && (
                        <div className={classes.emptyParamSuggestionStyle}>
                          <HvEmptyState
                            message={t("InvalidParameterMessage")}
                            icon={<img src={ICONS.INFORMATION} />}
                          />
                        </div>
                      )}
                    </HvLabel>
                  </HvFormElement>
                </HvGrid>
              </HvGrid>
            </HvGrid>
            <HvGrid item xs={5}>
              <HvGrid container spacing={0.5}>
                {sourceTargetUnit && (
                  <>
                    <HvGrid item xs={6} className={classes.dropDownStyle}>
                      <HvLabel id="labelOperator" label={t("Operator")}>
                        <Controller
                          name={t("TargetUnitOperatorValue")}
                          control={control}
                          render={({ field: { name } }) => (
                            <HvDropdown
                              name={name}
                              id="dropdownOperator"
                              aria-label="Single selection"
                              values={operatorList}
                              onChange={(selection) => {
                                const value = selection?.label;
                                setValue(name, value, { shouldValidate: true });
                                setOperator(selection?.label);
                              }}
                              status={parseStatus(name)}
                              statusMessage={parseStatusMessage(name)}
                            />
                          )}
                        />
                      </HvLabel>
                    </HvGrid>
                    <HvGrid item xs={6}>
                      <HvLabel label={t("Operand")}>
                        <Controller
                          name={t("targetUnitValue")}
                          control={control}
                          render={({ field: { name } }) => (
                            <HvInput
                              name={name}
                              value={
                                unitTargetValue
                                  ? unitTargetValue.toString()
                                  : ""
                              }
                              id={"unitConversionInput"}
                              className={appStyles.inputDefaultStyle}
                              type="number"
                              onChange={(e) => {
                                if (!isNaN(e.target.value)) {
                                  setValue(name, e.target.value, {
                                    shouldValidate: true,
                                  });
                                  setUnitTargetValue(e.target.value);
                                } else if (
                                  e.target.value === undefined ||
                                  e.target.value === ""
                                ) {
                                  setValue(name, "", { shouldValidate: true });
                                  setUnitTargetValue("");
                                } else if (e.target.value == INFINITY) {
                                  setValue(name, e.target.value, {
                                    shouldValidate: true,
                                  });
                                }
                              }}
                              status={parseStatus(name)}
                              statusMessage={parseStatusMessage(name)}
                            />
                          )}
                        />
                      </HvLabel>
                    </HvGrid>
                  </>
                )}
                <HvGrid item xs={6}>
                  <HvLabel id="valueLabel" label={t("Value")}>
                    <Controller
                      name={BIND_VALUE}
                      control={control}
                      render={({ field: { name } }) => (
                        <HvInput
                          id="bindValue"
                          name={name}
                          value={targetValue}
                          className={`${appStyles.inputDefaultStyle} ${classes.targetValueDailogStyle}`}
                          status={parseStatus(name)}
                          statusMessage={parseStatusMessage(name)}
                          readOnly
                        />
                      )}
                    />
                  </HvLabel>
                </HvGrid>
                {props.unitValue.length !== 0 && (
                  <HvGrid item xs={6} className={classes.dropDownStyle}>
                    <HvLabel id="unitLabel" label={t("UnitMandatory")}>
                      <Controller
                        name={t("Unit")}
                        control={control}
                        render={({ field: { name } }) => (
                          <HvDropdown
                            id="dropdown7"
                            aria-label="Single selection"
                            values={props.unitValue}
                            onChange={(selection) => {
                              const value = selection?.label;
                              setValue(name, value, { shouldValidate: true });
                              setTargetUnit(value);
                            }}
                            status={parseStatus(name)}
                            statusMessage={parseStatusMessage(name)}
                          />
                        )}
                      />
                    </HvLabel>
                  </HvGrid>
                )}
              </HvGrid>
            </HvGrid>
          </HvGrid>
          <div className={classes.warningMsgPosition}>
            {sourceTargetUnit && (
              <div className={classes.targetValueStyle}>
                <img src={ICONS.INFORMATION}></img>
                <HvTypography>{t("UnitMismatchMessage")}</HvTypography>
              </div>
            )}

            {targetValue === EMPTY_VAL && (
              <div className={classes.targetValueStyle}>
                <img src={ICONS.INFORMATION}></img>
                <HvTypography>{t("NoValue")}</HvTypography>
              </div>
            )}
          </div>
        </HvDialogContent>
        <HvDialogActions className={classes.actionStyle}>
          <HvButton id="cancelDataBind" category="ghost" onClick={handleClose}>
            {t("Cancel")}
          </HvButton>
          <HvButton type="submit" id={"data_Binding_submit"} category="primary">
            {t("SubmitBtnLabel")}
          </HvButton>
        </HvDialogActions>
      </form>
      <SnackBarView
        openSnack={openSnack}
        handleSnackClose={handleSnackClose}
        snackMessage={snackMessage}
        variant={variant}
      />
    </HvDialog>
  );
};

export default DataBindingView;

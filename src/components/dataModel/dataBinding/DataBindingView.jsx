import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
  HvTypography,
  HvLabel,
  HvGrid,
  HvInput,
  HvDropdown,
  HvLoading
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
  MMT_TASKID
} from "../../../core/constants";
import SnackBarView from "../../snackBar/SnackBarView";
import { INFINITY } from "../../../core/constants";
import { taskExecutionStatus } from "core/enums";
import { arresterTaskIdExists } from "core/utilities/arresterTableUtilities";
import React from 'react';

const useStyles = makeStyles((theme) => ({
  dialogStyle: {
    "& .HvDialog-paper:not(.fullscreen)": {
      minWidth: 760,
    },
    "& .css-wgjviv-MuiPaper-root-MuiDialog-paper":{
      maxWidth: "100%" 
    },
    "& .HvDialog-closeButton":{
      minWidth: "auto"
    }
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

  warningMsgPosition: {
    display: "flex",
    flexDirection: "column",
    marginTop: 30,
    gap: 5,
  },
  
  excutedNode:{
    borderLeft: `3px solid ${theme.hv.palette.accent.acce2}`,
    paddingLeft: 5,
    display: "initial"
  },
  notExcutedNode:{
    borderLeft: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
    paddingLeft: 5,
    display: "initial"
  },
  rootDropdown: {
    padding: 5,
    "& .HvDropdownList-listContainer": {
      padding: 5
    },
    "& .HvListItem-root": {
      padding: 5
    }
  },
  disablingText: {
    opacity: 0.4
  },
  loader:{
    width: 760,
    height: 385
  }
}));

const DataBindingView = (props) => {
  const { t } = useTranslation();
  const classes = useStyles();
  const appStyles = defaultAppStyles();
  const {
    handleTaskChange,
    suggestionList,
    taskValue,
    handleParamChange,
    suggestionParamList,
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
    isTaskLoading,
    loading,
    resourceIntLoading
  } = useDataBinding(props);

  const TaskControlIcon = ({ Status, label, disabledTask }) => {
    return(<div>
       <HvTypography className={`${Status === t("Success") ? classes.excutedNode : classes.notExcutedNode} ${disabledTask ? classes.disablingText : ""}`}>{label}</HvTypography>
    </div>)
  };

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
      {(loading || isTaskLoading || resourceIntLoading) ? <HvLoading className={classes.loader} /> :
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
                  <HvLabel id="taskLabel" label={t("TaskMandatory")}>
                    <Controller
                      name={BIND_TASK}
                      control={control}
                      render={({ field: { name } }) => (
                        <HvDropdown
                          maxHeight={250}
                          name={name}
                          id={"nodeTask"}
                          classes={{ rootList: classes.rootDropdown }}
                          values={suggestionList
                            .sort((a, b) =>
                              a.label.localeCompare(b.label, "en", {
                                numeric: true,
                              })
                            )
                            .map((arr) => {
                              let isDisabled = (arr?.status === taskExecutionStatus.Uninitialized || 
                                ((arr?.status === taskExecutionStatus.NotSaved || arr?.status === undefined) &&
                                  (arresterTaskIdExists(arr?.groupID) || arr?.taskId == MMT_TASKID))) ? true : false;
                              return {
                                id: arr.id,
                                label: (
                                  <TaskControlIcon
                                    Status={arr?.status}
                                    label={arr?.label}
                                    disabledTask={isDisabled}
                                  />
                                ),
                                taskId: arr?.taskId,
                                status: arr?.status,
                                groupID: arr?.groupID,
                                selected:
                                  taskValue?.trim() === arr?.label?.trim(),
                                searchValue: arr?.label.trim(),
                                disabled: isDisabled
                              };
                            })}
                          onChange={handleTaskChange}
                          status={parseStatus(name)}
                          showSearch
                          hasTooltips
                          statusMessage={parseStatusMessage(name)}
                        />
                      )}
                    />
                  </HvLabel>
                </HvGrid>
                <HvGrid item xs={6}>
                  <HvLabel id="parameterLabel" label={t("ParameterMandatory")}>
                    <Controller
                      name={BIND_PARAM}
                      control={control}
                      render={({ field: { name } }) => (
                        <HvDropdown
                          maxHeight={250}
                          name={name}
                          id={"taskParameter"}
                          values={suggestionParamList}
                          onChange={handleParamChange}
                          status={parseStatus(name)}
                          showSearch
                          hasTooltips
                          statusMessage={parseStatusMessage(name)}
                          classes={{ rootList: classes.rootDropdown }}
                        />
                      )}
                    />
                  </HvLabel>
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
                            singleSelectionToggle={false}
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
      </form> }
      <SnackBarView
        openSnack={openSnack}
        handleSnackClose={handleSnackClose}
        snackMessage={snackMessage}
        variant={variant}
      />
    </HvDialog>
  );
};

export default React.memo(DataBindingView);

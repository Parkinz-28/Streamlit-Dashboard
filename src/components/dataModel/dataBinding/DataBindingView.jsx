import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
  HvTypography,
  HvSwitch,
  HvFormElement,
  HvLabel,
  HvSuggestions,
  HvGrid,
  HvInput,
  HvDropdown,
  HvWarningText
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import useDataBinding from './useDataBinding';
import { makeStyles } from "@mui/styles";
import { ICONS } from "../../../assets/icons/icons";
import { defaultAppStyles } from "../../../core/themes/defaultAppStyles";
import { Controller } from "react-hook-form";
import { BIND_TASK, BIND_PARAM, BIND_VALUE, EMPTY_VAL } from "../../../core/constants";

const useStyles = makeStyles((theme) => ({
  dialogStyle: {
    "& .HvDialog-paper:not(.fullscreen)": {
      width: 620,
    }
  },
  titleStyle: {
    borderBottom: "3px solid #F0F0F0",
    marginBottom: 20
  },
  contentStyle: {
    marginBottom: 50

  },
  outPutStyle: {
    "& .HvInput-root": {
      paddingTop: 22,
    },
  },
  dropDownStyle: {
    "& .HvBaseDropdown-header": {
      "marginTop": 22,
    },
    "& .HvSuggestions-popper": {
      position: "relative"
    }
  },
  suggestionTaskStyle: {
    "& .HvSuggestions-root": {
      position: "absolute",
      width: "60%",
      boxShadow: "0 2px 12px rgb(65 65 65 / 12 %)",
      padding: 5,
      marginTop: 4
    },
    "& .HvListItem-root": {
      borderLeft: "3px solid #F0F0F0",
      marginBottom: 2
    }
  },
  suggestionParamStyle: {
    "& .HvSuggestions-root": {
      position: "absolute",
      width: "60%",
      boxShadow: "0 2px 12px rgb(65 65 65 / 12 %)",
      padding: 5,
      marginTop: 4
    },
  },
  actionStyle: {
    "& .HvDialogActions-root": {
      borderTop: "none",
      height: 75
    }
  },
  unitConversionStyle: {
    display: "flex",
    marginBottom: 10
  },
  targetValueStyle: {
    marginTop: 30,
    color: '#DB6B22',
    display: "flex",
    gap: 5,
    "& .HvTypography-normalText": {
      color: '#DB6B22'
    }
  },
  targetValueDailogStyle: {
    "& .HvBaseInput-inputRoot": {
      backgroundColor: `${theme.hv.palette.semantic.sema7}`
    },
    "& .HvBaseInput-input": {
      color: `${theme.hv.palette.atmosphere.atmo5}`,
    }
  }
}));

const DataBindingView = (props) => {
  const { t } = useTranslation();
  const classes = useStyles();
  const appStyles = defaultAppStyles();
  const { handleChange, handleSelection, open, suggestionList, taskValue, paramValue, openParam,
    inputRef, setOpen, inputParamRef, handleParamChange, handleParamSelection, suggestionParamList,
    setOpenParam, handleClose, handleSubmit, parseStatusMessage, parseStatus, setUnitTargetValue, setOperator,
    onSubmit, control, setValue, targetValue, sourceTargetUnit, value, suggestions, taskError, setTaskError
  } = useDataBinding(props);

  const values = suggestionList.map((data) => ({ id: String(data.id), label: data.label, taskId: data.taskId })).slice(0, 6);
  const paramValues = suggestionParamList.map((label, id) => ({ id: String(id), label })).slice(0, 6);

  return (
    <HvDialog
      open={props.openDataBindingDialog}
      onClose={handleClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      disableBackdropClick
      className={`${appStyles.dialogHeight} ${classes.dialogStyle}`}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <HvDialogTitle id="data-binding-title" customIcon={<img src={ICONS.BINDTITLE} />} className={classes.titleStyle}>
          {`${t("BindingTitle")}${props.title}`}
        </HvDialogTitle>
        <HvDialogContent className={classes.contentStyle} >
          <div className={classes.unitConversionStyle}>
            <HvTypography variant="xxsTitle" style={{ flexGrow: 3 }} >{t("Source")}</HvTypography>
            <HvTypography variant="xxsTitle" style={{ flexGrow: 2 }}>{t("Target")}</HvTypography>
          </div>
          <HvGrid container spacing={1}>
            <HvGrid item xs={7}>
              <HvGrid container spacing={1}>
                <HvGrid item xs={6}>
                  <HvFormElement className={classes.suggestionTaskStyle}>
                    <HvLabel id="countries" label={t("Task")}>
                      <Controller
                        name={BIND_TASK}
                        control={control}
                        render={({ field: { name } }) => (
                          <HvInput
                            name={name}
                            value={taskValue}
                            inputRef={inputRef}
                            placeholder={t("Task")}
                            onChange={handleChange}
                            className={appStyles.inputDefaultStyle}
                            status={parseStatus(name)}
                            statusMessage={parseStatusMessage(name)}
                            onBlur={(evt, value) => {
                              suggestions.map((data) => {
                                if (data.label !== value && value) {
                                  setTaskError(true);
                                } else {
                                  setTaskError(false);
                                }
                              })
                              setValue(name, value, { shouldValidate: true })
                            }
                            }
                          />
                        )}
                      />
                      <HvSuggestions
                        expanded={open}
                        anchorEl={inputRef.current?.parentElement}
                        onClose={() => setOpen(false)}
                        onSuggestionSelected={handleSelection}
                        suggestionValues={values}
                      />
                    </HvLabel>
                  </HvFormElement>
                </HvGrid>
                <HvGrid item xs={6}>
                  <HvFormElement className={classes.suggestionParamStyle}>
                    <HvLabel id="countries" label={t("Parameter")}>
                      <Controller
                        name={BIND_PARAM}
                        control={control}
                        render={({ field: { name } }) => (
                          <HvInput
                            name={name}
                            value={paramValue}
                            inputRef={inputParamRef}
                            placeholder={t("Parameter")}
                            onChange={handleParamChange}
                            className={appStyles.inputDefaultStyle}
                            status={parseStatus(name)}
                            statusMessage={parseStatusMessage(name)}
                            onBlur={(evt, value) => {
                              console.log(value);
                              setValue(name, value, { shouldValidate: true });
                            }
                            }
                          />
                        )}
                      />
                      <HvSuggestions
                        expanded={openParam}
                        anchorEl={inputParamRef.current?.parentElement}
                        onClose={() => setOpenParam(false)}
                        onSuggestionSelected={handleParamSelection}
                        suggestionValues={paramValues}
                      />
                    </HvLabel>
                  </HvFormElement>
                </HvGrid>
              </HvGrid>
            </HvGrid>
            <HvGrid item xs={5}>
              <HvGrid container spacing={.5}>
                {sourceTargetUnit &&
                  <>
                    <HvGrid item xs={6} className={classes.dropDownStyle}>
                      <Controller
                        name={"targetUnitValue"}
                        control={control}
                        render={({ field: { name } }) => (
                          <HvDropdown
                            name={name}
                            id="dropdownOperator"
                            aria-label="Single selection"
                            onChange={(selection) => {
                              setOperator(selection?.label);
                              const value = selection?.label;
                              setValue(name, value, { shouldValidate: true });
                            }}
                            values={value}
                          />)
                        } />
                    </HvGrid>
                    <HvGrid item xs={6} className={classes.outPutStyle}>
                      <HvInput
                        defaultValue={1}
                        id={"unitConversionInput"}
                        className={appStyles.inputDefaultStyle}
                        onChange={(e) => { setUnitTargetValue(e.target.value) }}
                      />
                    </HvGrid>
                  </>
                }
                <HvGrid item xs={6} className={classes.outPutStyle}>
                  <Controller
                    name={BIND_VALUE}
                    control={control}
                    render={({ field: { name } }) => (
                      <HvInput
                        name={name}
                        value={targetValue}
                        id={""}
                        className={`${appStyles.inputDefaultStyle} ${classes.targetValueDailogStyle}`}
                        status={parseStatus(name)}
                        statusMessage={parseStatusMessage(name)}
                        readOnly
                      />
                    )} />
                </HvGrid>
                {props.unitValue.length !== 0 &&
                  <HvGrid item xs={6} className={classes.dropDownStyle}>
                    <Controller
                      name={"unit"}
                      control={control}
                      render={({ field: { name } }) => (
                        <HvDropdown
                          id="dropdown7"
                          aria-label="Single selection"
                          values={props.unitValue}
                          onChange={(selection) => {
                            const value = selection?.label;
                            setValue(name, value, { shouldValidate: true });
                          }}
                          status={parseStatus(name)}
                          statusMessage={parseStatusMessage(name)}
                        />
                      )} />
                  </HvGrid>}
              </HvGrid>
            </HvGrid>
          </HvGrid>
          {taskError && <HvWarningText id="warningText-disabled" isVisible disableBorder={true} >Task is not Valid</HvWarningText>}
          {sourceTargetUnit && <HvWarningText id="warningText-disabled" isVisible disableBorder={true} className={classes.targetValueStyle}>Source units don't match the target unit</HvWarningText>}
          {targetValue === EMPTY_VAL &&
            <div className={classes.targetValueStyle}>
              <img src={ICONS.INFORMATION}></img>
              <HvTypography>{t("NoValue")}</HvTypography>
            </div>}
        </HvDialogContent>
        <HvDialogActions className={classes.actionStyle}>
          <HvButton category="ghost" onClick={handleClose}>{t("Cancel")}</HvButton>
          <HvButton type="submit" id={"data_Binding_submit"} category="primary" >{t("Submit")}</HvButton>
        </HvDialogActions>
      </form>
    </HvDialog >
  );
}

export default DataBindingView;

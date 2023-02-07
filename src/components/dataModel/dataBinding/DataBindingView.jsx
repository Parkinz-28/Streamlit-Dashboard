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
  HvBaseInput,
  HvSuggestions,
  HvGrid,
  HvInput,
  HvDropdown
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import useDataBinding from './useDataBinding';
import { makeStyles } from "@mui/styles";
import PropTypes from "prop-types";
import { t } from "i18next";
import { ICONS } from "../../../assets/icons/icons";
import { defaultAppStyles } from "../../../core/themes/defaultAppStyles";
import { Controller } from "react-hook-form";

const useStyles = makeStyles((theme) => ({
  dialogStyle: {
    "& .MuiDialog-root": {
      minWidth: "70%",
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
  suggestionStyle: {
    "& .HvSuggestions-root": {
      position: "absolute",
      width: "27%",
      boxShadow: "0 2px 12px rgb(65 65 65 / 12 %)"
    }
  },
  actionStyle: {
    "& .HvDialogActions-root": {
      borderTop: "none"
    }
  },
  unitConversionStyle: {
    display: "flex",
    // // gap: "55%",
    marginBottom: 10
  },
  // suggestionStyle: {
  //   "& .HvSelectionList-listbox": {
  //     borderLeft: "1px solid #F0F0F0"
  //   }
  // }
}));

const DataBindingView = (props) => {
  const { t } = useTranslation();
  const classes = useStyles();
  const appStyles = defaultAppStyles();
  const { handleChange, handleSelection, open, suggestionList, setSuggestionList, taskValue, paramValue, openParam,
    inputRef, setOpen, setTaskValue, inputParamRef, handleParamChange, handleParamSelection, suggestionParamList,
    setOpenParam, handleClose, handleSubmit, parseStatusMessage, parseStatus,
    onSubmit, control, setValue, targetValue } = useDataBinding(props);

  const values = suggestionList.map((data) => ({ id: String(data.id), label: data.label, taskId: data.taskId })).slice(0, 6);
  const paramValues = suggestionParamList.map((label, id) => ({ id: String(id), label })).slice(0, 6);
  //console.log("props.unitVlaue", props.unitValue);
  return (
    <HvDialog
      open={props.openDataBindingDialog}
      onClose={handleClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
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
            {/* <HvSwitch
              id="engine-control"
              aria-label="Engine Control"
              style={{ gap: 1 }}
            />
            <HvTypography variant="xxsTitle">{t("UnitConversion")}</HvTypography> */}
          </div>
          <HvGrid container spacing={1}>
            <HvGrid item xs={7}>
              <HvGrid container spacing={1}>
                <HvGrid item xs={6}>
                  <HvFormElement className={classes.suggestionStyle}>
                    <HvLabel id="countries" label={t("Task")}>
                      <Controller
                        name={"task"}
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
                            onBlur={(evt, value) =>
                              setValue(name, value, { shouldValidate: true })
                            }
                          />
                        )}
                      />
                      <HvSuggestions
                        expanded={open}
                        anchorEl={inputRef.current?.parentElement}
                        onClose={() => setOpen(false)}
                        // onKeyDown={handleSuggestionsKey}
                        onSuggestionSelected={handleSelection}
                        suggestionValues={values}
                      // className={classes.suggestionStyle}
                      />
                    </HvLabel>
                  </HvFormElement>
                </HvGrid>
                <HvGrid item xs={6}>
                  <HvFormElement className={classes.suggestionStyle}>
                    <HvLabel id="countries" label={t("Parameter")}>
                      <Controller
                        name={"parameter"}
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
                            onBlur={(evt, value) =>
                              setValue(name, value, { shouldValidate: true })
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
                <HvGrid item xs={6} className={classes.outPutStyle}>
                  <Controller
                    name={"boundValue"}
                    control={control}
                    render={({ field: { name } }) => (
                      <HvInput
                        name={name}
                        value={targetValue ? targetValue : "no data bound"}
                        id={""}
                        className={appStyles.inputDefaultStyle}
                        status={parseStatus(name)}
                        statusMessage={parseStatusMessage(name)}
                        disabled
                      />
                    )} />
                </HvGrid>
                <HvGrid item xs={6} className={classes.dropDownStyle}>
                  <Controller
                    name={"unit"}
                    control={control}
                    render={({ field: { name } }) => (
                      <HvDropdown
                        id="dropdown7"
                        aria-label="Single selection"
                        onChange={(item) => console.log(item)}
                        values={props.unitValue}
                        onChange={(selection) => {
                          const value = selection?.label;
                          setValue(name, value, { shouldValidate: true });
                        }}
                        status={parseStatus(name)}
                        statusMessage={parseStatusMessage(name)}
                      />
                    )} />
                </HvGrid>
              </HvGrid>
            </HvGrid>
          </HvGrid>
        </HvDialogContent>
        <HvDialogActions className={classes.actionStyle}>
          <HvButton category="ghost" onClick={handleClose}>{t("Cancel")}</HvButton>
          <HvButton type="submit" id={"data_Binding_submit"} category="primary" >{t("Submit")}</HvButton>
        </HvDialogActions>
      </form>
    </HvDialog >
  );
}

DataBindingView.propTypes = {
  // messageId: PropTypes.string.isRequired,
  // titleId: PropTypes.string.isRequired,
}

DataBindingView.defaultProps = {
  // messageId: 'OnCancelConfimationMessage',
  // titleId: 'Confirmation',
}

export default DataBindingView;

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
    gap: 5,
    marginBottom: 10
  }
}));

const DataBindingView = (props) => {
  const { t } = useTranslation();
  const classes = useStyles();
  const appStyles = defaultAppStyles();
  const { handleChange, handleSelection, open, suggestionList, setSuggestionList, value, paramValue, openParam,
    inputRef, setOpen, setValue, inputParamRef, handleParamChange, handleParamSelection, suggestionParamList, setOpenParam } = useDataBinding(props);

  const values = suggestionList.map((data) => ({ id: String(data.id), label: data.label, taskId: data.taskId })).slice(0, 6);
  const paramValues = suggestionParamList.map((label, id) => ({ id: String(id), label })).slice(0, 6);

  return (
    <HvDialog
      open={true}
      // onClose={handleClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      className={`${appStyles.dialogHeight} ${classes.dialogStyle}`}
    >
      <>
        <form>
          <HvDialogTitle id="data-binding-title" customIcon={<img src={ICONS.BINDTITLE} />} className={classes.titleStyle}>
            {"Data Binding to Udn"}
          </HvDialogTitle>
          <HvDialogContent className={classes.contentStyle} >
            <div className={classes.unitConversionStyle}>
              {/* <HvGrid container >
              <HvGrid item xs={5}> */}
              <HvTypography variant="xxsTitle" style={{ flexGrow: 3 }}>Source</HvTypography>
              {/* </HvGrid>
              <HvGrid item xs={2}> */}
              <HvTypography variant="xxsTitle" style={{ gap: 1 }}>Target</HvTypography>
              {/* </HvGrid>
              <HvGrid item xs={5} className={classes.unitConversionStyle}> */}
              <HvSwitch
                id="engine-control"
                aria-label="Engine Control"
                style={{ gap: 1 }}
              />
              <HvTypography variant="xxsTitle">Unit conversion</HvTypography>
              {/* </HvGrid>
            </HvGrid> */}
            </div>
            <HvGrid container spacing={1}>
              <HvGrid item xs={7}>
                <HvGrid container spacing={1}>
                  <HvGrid item xs={6}>
                    <HvFormElement className={classes.suggestionStyle}>
                      <HvLabel id="countries" label="Task">
                        <HvBaseInput
                          value={value}
                          inputRef={inputRef}
                          placeholder="Task"
                          onChange={handleChange}
                          // inputProps={{ "aria-labelledby": "countries" }}
                          className={appStyles.inputDefaultStyle}
                        />
                        <HvSuggestions
                          expanded={open}
                          anchorEl={inputRef.current?.parentElement}
                          onClose={() => setOpen(false)}
                          // onKeyDown={handleSuggestionsKey}
                          onSuggestionSelected={handleSelection}
                          suggestionValues={values}
                        />
                      </HvLabel>
                    </HvFormElement>
                  </HvGrid>
                  <HvGrid item xs={6}>
                    <HvFormElement className={classes.suggestionStyle}>
                      <HvLabel id="countries" label="Parameter">
                        <HvBaseInput
                          value={paramValue}
                          inputRef={inputParamRef}
                          placeholder="Parameter"
                          onChange={handleParamChange}
                          className={appStyles.inputDefaultStyle}
                        // inputProps={{ "aria-labelledby": "countries" }}
                        />
                        <HvSuggestions
                          expanded={openParam}
                          anchorEl={inputParamRef.current?.parentElement}
                          onClose={() => setOpenParam(false)}
                          // onKeyDown={handleSuggestionsKey}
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
                    <HvInput
                      id={""}
                      // defaultValue={props.computingSelectedRowData.task_name}
                      className={appStyles.inputDefaultStyle}
                      placeholder={t('No Data Bound')}
                      disabled
                    />
                  </HvGrid>
                  <HvGrid item xs={6} className={classes.dropDownStyle}>
                    <HvDropdown
                      id="dropdown7"
                      aria-label="Single selection"
                      onChange={(item) => console.log(item)}
                      values={[
                        { id: "id-1", label: "h.v.", selected: true },
                        { id: "id-2", label: "kvh" },
                        { id: "id-3", label: "p.v" },
                      ]}
                    />
                  </HvGrid>
                </HvGrid>
              </HvGrid>
            </HvGrid>
          </HvDialogContent>
          <HvDialogActions className={classes.actionStyle}>
            <HvButton category="ghost">Submit</HvButton>
            <HvButton>CANCEL</HvButton>
          </HvDialogActions>
        </form>
      </>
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

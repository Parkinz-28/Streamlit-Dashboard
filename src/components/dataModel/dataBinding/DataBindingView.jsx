import React from 'react';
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
  HvLoading,
  HvTooltip,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { makeStyles } from "@mui/styles";
import { Controller } from "react-hook-form";

import useDataBinding from "./useDataBinding";
import { ICONS } from "assets/icons/icons";
import { defaultAppStyles } from "core/themes/defaultAppStyles";
import {
  BIND_TASK,
  BIND_PARAM,
  BIND_VALUE,
  EMPTY_VAL,
  MMT_TASKID,
  BOUNDDATAMSG,
  COMPLEX,
  MAX_TASK_DESCRIPTION_LENGTH,
  MAX_TASK_NAME,
  MAX_TASK_LENGTH
} from "core/constants";
import { Close } from "@hitachivantara/uikit-react-icons";
import { integratorStatus, taskNodeTypes } from "core/enums";
import { taskExecutionStatus } from "core/enums";
import { arresterTaskIdExists } from "core/utilities/arresterTableUtilities";
import { RemoveParenthesesAndInside } from "core/utilities/regex";

const useStyles = makeStyles((theme) => ({
  dialogStyle: {
    "& .HvDialog-paper:not(.fullscreen)": {
      minWidth: 760,
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto",
    },
  },
  titleStyle: {
    height: 75,
    borderBottom: "3px solid #F0F0F0",
    marginBottom: 20,
  },
  contentStyle: {
    padding: "none",
    height: "320px",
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
  newTargetValueBeforeBind: {
    paddingLeft: "10px",
    userSelect: "none",
    "& .HvBaseInput-inputRoot": {
      paddingLeft: "8px",
      width: "277px",
      border:`1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      background: `${theme.hv.palette.accent.acce7}`,
    },
    "& .HvBaseInput-input": {
      textAlign: "right",
      color: `${theme.hv.palette.atmosphere.atmo5}`,
    },
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
  },
  newTargetValueAfterBind: {
    paddingLeft: "10px",
    userSelect: "none",
    "& .HvBaseInput-inputRoot": {
      paddingLeft: "8px",
      width: "277px",
      backgroundColor: `${theme.hv.palette.semantic.sema7}`,
    },
    "& .HvBaseInput-input": {
      textAlign: "right",
      marginRight: 0,
      color: `${theme.hv.palette.atmosphere.atmo5}`,
    },
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
  },
  warningMsgPosition: {
    display: "flex",
    flexDirection: "column",
    marginTop: 30,
    gap: 5,
  },
  excutedNode: {
    borderLeft: `3px solid ${theme.hv.palette.accent.acce2}`,
    paddingLeft: 5,
    display: "flex",
    height: "20px",
  },
  notExcutedNode: {
    borderLeft: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
    paddingLeft: 5,
    display: "flex",
    height: "20px",
  },
  rootDropdown: {
    padding: 5,
    position: "absolute",
    "& .HvDropdownList-listContainer": {
      padding: 5,
    },
    "& .HvListItem-root": {
      padding: 5,
    },
    "& .inputBorderContainer": {
      backgroundColor: "none",
      width: "0px",
    },
  },
  actionBarStyles: {
    display: "flex",
    justifyContent: "flex-end",
  },
  lable: {
    padding: "2px 0px 6px 2px",
  },
  labelTask: {
    padding: "2px 0px 2px 2px",
    userSelect: "none",
  },
  drodownBox: {
    width: "277px",
  },
  valueBox: {
    width: "200px",
    paddingLeft: "12px",
    "& .HvBaseInput-inputRoot": {
      paddingLeft: "8px",
      width: "260px",
      fontWeight: "600"
    },
    "& .HvBaseInput-input": {
      textAlign: "right",
      color: `${theme.hv.palette.atmosphere.atmo5}`,
    },
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
  },
  labelParameter: {
    padding: "12px 0px 6px 2px",
  },
  newLabelParameter: {
    padding: "12px 0px 6px 2px",
    userSelect: "none",
  },
  labelValue: {
    padding: "10px 0px 6px 3px",
  },
  newLabelValue: {
    padding: "10px 0px 6px 10px",
    userSelect: "none",
  },
  targetContenerGrid: {
    borderRadius: "10px",
    padding: "10px",
    border: `1px solid ${theme.hv.palette.accent.acce2}`,
    backgroundColor: `${theme.hv.palette.semantic.sema7}`,
  },
  backgrounColorGrid: {
    borderRadius: "10px",
    padding: "10px",
    border: `1px solid ${theme.hv.palette.accent.acce7}`,
    background: `${theme.hv.palette.accent.acce7}`,
  },
  inputBox: {
    "& .HvBaseInput-input": {
      marginLeft: "7px",
      fontSize: "13px",
      fontWeight:"400"
    },
    "& .HvBaseInput-inputRoot": {
      width: "277px",
      userSelect: "none",
      background: `${theme.hv.palette.accent.acce7}`,
    },
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
  },
  inputBoxAfterBind: {
    "& .HvBaseInput-input": {
      marginLeft: "7px",
      fontSize: "13px",
      fontWeight: "400",
    },
    "& .HvBaseInput-inputRoot": {
      width: "277px",
      backgroundColor: `${theme.hv.palette.semantic.sema7}`,
    },
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
  },
  root: {
    display: "flex",
    alignItem: "center",
  },
  allInputIcon: {
    width: "22px",
    paddingBottom: "2px",
  },
  paraInputIcon: {
    width: "22px",
    paddingTop: "2px",
  },
  taskInputLabel: {
    padding: "4px 0px 5px 4px",
  },
  parameaterInputLabel: {
    width: "200px",
    padding: "6px 0px 5px 4px",
    overflow: "hidden",
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  labelTooltip:{
    "& .HvTypography-normalText":{
     maxHeight: '200px',
     overflowY: 'auto',
    }
  },
  targetContener: {
    border: ` 2px solid ${theme.hv.palette.accent.acce9}`,
    padding: "10px",
    borderRadius: "10px",
  },
  outdatedStyle: {
    borderLeft: `3px solid ${theme.hv.palette.semantic.sema3}`,
    paddingLeft: 5,
    display: "flex",
    height: "20px",
  },
  notExecutedStyle: {
    borderLeft: `3px solid ${theme.hv.palette.accent.acce1}`,
    paddingLeft: 5,
    display: "flex",
    height: "20px",
  },
  activeStatus: {
    borderLeft: `3px solid ${theme.hv.palette.semantic.sema1}`,
    paddingLeft: 5,
    display: "flex",
    height: "20px",
  },
  loader: {
    width: 760,
    height: 395,
  },
  createBinding:{
    minWidth: "110px",
  },
  disable:{
    opacity: "0.6"
  },
  valueTooltip:{
    "& .HvTooltip-tooltip":{
    color: `${theme.hv.palette.base.base2}`,
    overflow:"hidden",
    display: "block",
  }
},
tooltipValue:{
  maxHeight:"250px",overflow:"auto"
},
targetunit:{
  textAlign: "center",
  width: "60px",
  padding: "8px 10px 0px 2px",
  color: `${theme.hv.palette.atmosphere.atmo5}`,
},
targetAfterBindUnit:{
  "& .HvBaseInput-input": {
  marginRight: 0,
  }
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
    onSubmit,
    control,
    targetValue,
    sourceTargetUnit,
    isTaskLoading,
    clearAllClickHandler,
    paramValue,
    toggleCheck,
    isParamDropDownOpen,
    loading,
    resourceIntLoading,
    filterData1,
    filterData2,
  } = useDataBinding(props);

  const TaskControlIcon = ({ Status, label, type, disabledTask }) => {
    return (
      <div>
        <div
          className={`${
            Status === t("Success")
              ? classes.excutedNode
              : Status === integratorStatus.Outdated
              ? classes.outdatedStyle
              : Status === integratorStatus.Latest
              ? classes.activeStatus
              : Status === integratorStatus.NotAvailable ||
                Status === integratorStatus.Available ||
                (label === t("From_MCP") && Status === undefined)
              ? classes.notExecutedStyle
              : classes.notExcutedNode
          } ${disabledTask ? classes.disablingText : ""}`}
        >
          <span>
            {
              <img
                src={
                  type === taskNodeTypes.integrator
                    ? ICONS.INTNODE
                    : ICONS.COMPUTINGTASK
                }
                className={classes.allInputIcon}
              />
            }
          </span>
          <HvTypography className={classes.taskInputLabel}>
            {label}
          </HvTypography>
        </div>
      </div>
    );
  };
  const ParameaterControlIcon = ({ label,disabled }) => {
    return (     
        <div style={{ display: "flex"}} className={disabled === "complex" ? classes.disable : ""} >
          <span>
            {<img src={ICONS.INTNODE} className={classes.paraInputIcon} />}
          </span>
          <HvTooltip 
              title={label.length >= MAX_TASK_NAME &&   <div className={classes.tooltipValue}><HvTypography>{label}</HvTypography></div>}
              classes={{popper:classes.valueTooltip}}
          >
          <HvTypography className={[classes.parameaterInputLabel]}>
          {label}
          </HvTypography>
          </HvTooltip>
        </div>   
    );
  };

  const suggestionData=(suggestionList)=>{ 
            return  suggestionList.sort((a, b) =>
              a.label.localeCompare(b.label, "en", {
                  numeric: true,
                 })).map((arr) => {
                let isDisabled = arr?.status === taskExecutionStatus.Uninitialized ||
                ((arr?.status === taskExecutionStatus.NotSaved ||
                arr?.status === undefined) && (arresterTaskIdExists(arr?.groupID) || arr?.taskId == MMT_TASKID))
                ? true : false;
              return {
                  id: arr.id,
                  label: ( <TaskControlIcon type={arr?.type} Status={arr?.status} label={arr?.label} disabledTask={isDisabled} />),
                  taskId: arr?.taskId,
                  status: arr?.status,
                  groupID: arr?.groupID,
                  selected: taskValue?.trim() === arr?.label?.trim(),
                  searchValue: arr?.label.trim(),
                  type: arr?.type.toString().trim(),
                  disabled: isDisabled,
               };
              })}
const suggestionParamListData = ()=>{
  return suggestionParamList.map((arr) => {
    const changedValue = !isParamDropDownOpen
      ? arr?.label.replace(
          RemoveParenthesesAndInside,
          ""
        )
      : arr?.label;
    return {
      label: (
        <ParameaterControlIcon
          label={
            isParamDropDownOpen &&
            paramValue !== arr?.value
              ? arr?.value
              : changedValue
          }
          disabled={arr.value_type}
        />
      ),
      value: arr?.value,
      value_type: arr?.value_type,
      selected: paramValue === arr?.value,
      disabled:
        arr.value_type === COMPLEX ? true : false,
    };
  })
}
let taskData =props.taskLabel || filterData1[0] || filterData2[0]
let unitTargetValue = props?.unitValue.find((item)=> item.selected === true)
let targetValueDefault =  targetValue !== BOUNDDATAMSG ?  `${targetValue.toString().split(" ")[0]}` : BOUNDDATAMSG 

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
      {loading || isTaskLoading || resourceIntLoading ? (
        <HvLoading className={classes.loader} />
      ) : (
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
            <HvGrid container spacing={0}>
              <HvGrid
                container
                xs={5}
                spacing={0}
                className={classes.targetContener}
              >
                <HvGrid item xs={6} spacing={0}>
                  <HvLabel
                    id="taskLabel"
                    label={t("TaskMandatory")}
                    className={classes.lable}
                  >
                    <Controller
                      name={BIND_TASK}
                      control={control}
                      render={({ field: { name } }) => (
                        <HvDropdown
                          maxHeight={250}
                          name={name}
                          placeholder={t("Select_Task")}
                          className={classes.drodownBox}
                          id={"nodeTask"}
                          classes={{ rootList: classes.rootDropdown }}
                          values={suggestionData(suggestionList)}
                          onChange={handleTaskChange}
                          status={parseStatus(name)}
                          showSearch
                          hasTooltips
                          statusMessage={parseStatusMessage(name)}
                        />
                      )}
                    />
                  </HvLabel>
                  <HvLabel
                    id="parameterLabel"
                    label={t("ParameterMandatory")}
                    className={classes.labelParameter}
                  >
                    <Controller
                      name={BIND_PARAM}
                      control={control}
                      render={({ field: { name } }) => (
                        <HvDropdown
                          maxHeight={200}
                          name={name}
                          placeholder={t("Select_Parameter")}
                          id={"taskParameter"}
                          className={classes.drodownBox}
                          values={suggestionParamListData(suggestionParamList)}
                          onToggle={(e, open) => toggleCheck(e, open)}
                          onChange={handleParamChange}
                          status={parseStatus(name)}
                          showSearch
                          statusMessage={parseStatusMessage(name)}
                          classes={{ rootList: classes.rootDropdown }}
                        />
                      )}
                    />
                  </HvLabel>
                </HvGrid>
                <HvGrid>
                  <HvGrid xs={6}>
                    <HvLabel
                      id="valueLabel"
                      label={t("Value")}
                      className={classes.labelValue}
                    >
                    <HvTooltip classes={{popper:classes.valueTooltip}} title={targetValue.length > MAX_TASK_DESCRIPTION_LENGTH && <div className={classes.tooltipValue}><HvTypography>{targetValue}</HvTypography></div>} >
                    <div >
                      <Controller
                        name={BIND_VALUE}
                        control={control}
                        render={({ field: { name } }) => (
                          <HvInput
                            id="bindValue"
                            name={name}
                            value={targetValue}
                            className={classes.valueBox}
                            status={parseStatus(name)}
                            statusMessage={parseStatusMessage(name)}
                            readOnly
                          />
                        )}
                      />
                        </div>
                       </HvTooltip>                     
                    </HvLabel>
                  </HvGrid>
                </HvGrid>
              </HvGrid>
              <HvGrid container xs={2} spacing={0}>
                <img
                  style={{ paddingLeft: "20px" }}
                  src={
                    taskValue !== "" &&
                    targetValue !== BOUNDDATAMSG &&
                    !targetValue.toString().includes(EMPTY_VAL) &&
                    suggestionParamList !== []
                      ? ICONS.ATSIGNBLUECOLOR
                      : ICONS.ATSIGN
                  }
                />
              </HvGrid>
              <HvGrid
                container
                xs={5}
                spacing={0}
                className={[
                  taskValue !== "" &&
                  targetValue !== BOUNDDATAMSG &&
                  !targetValue.toString().includes(EMPTY_VAL) &&
                  suggestionParamList !== []
                    ? classes.targetContenerGrid
                    : classes.backgrounColorGrid,
                ]}
                readOnly={true}
              >
                <HvGrid item spacing={1} xs={6}>
                  <HvLabel
                    id="taskLabel"
                    label={t("TaskMandatory")}
                    className={classes.labelTask}
                  >
                  <HvTooltip title={taskData.length > MAX_TASK_LENGTH && <HvTypography>{taskData}</HvTypography> }>
                        <div>
                    <HvInput
                      startAdornment={
                        <img
                          src={
                            props?.isAggrigator
                              ? ICONS.INTEGRATOR
                              : ICONS.COMPUTINGTASK
                          }
                          className={classes.allInputIcon}
                        />
                      }
                      value={taskData}
                      readOnly={true}
                      className={[
                        taskValue !== "" &&
                        targetValue !== BOUNDDATAMSG &&
                        !targetValue.toString().includes(EMPTY_VAL) &&
                        suggestionParamList !== []
                          ? classes.inputBoxAfterBind
                          : classes.inputBox,
                      ]}
                    />
                    </div>
                    </HvTooltip>
                  </HvLabel>
                  <HvLabel
                    label={t("ParameterMandatory")}
                    className={classes.newLabelParameter}
                  >
                    <HvInput
                      startAdornment={
                        <img
                          src={ICONS.INTEGRATOR}
                          className={classes.allInputIcon}
                        />
                      }
                      value={props.title}
                      readOnly={true}
                      className={[
                        taskValue !== "" &&
                        targetValue !== BOUNDDATAMSG &&
                        !targetValue.toString().includes(EMPTY_VAL) &&
                        suggestionParamList !== []
                          ? classes.inputBoxAfterBind
                          : classes.inputBox,
                      ]}
                    />
                  </HvLabel>
                </HvGrid>
                <HvGrid container spacing={1}>
                  <HvGrid xs={6}>
                    <HvLabel
                      id="valueLabel"
                      label={t("Value")}
                      className={classes.newLabelValue}
                    >
                      <HvTooltip classes={{popper:classes.valueTooltip}} title={targetValue.length > MAX_TASK_DESCRIPTION_LENGTH && <div className={classes.tooltipValue}><HvTypography>{`${targetValue.split(" ")[0]}`}</HvTypography></div>} >
                    <div>
                      <Controller
                        name={BIND_VALUE}
                        control={control}
                        render={({ field: { name } }) => (
                          <HvInput
                            id="bindValue"
                            name={name}
                            value={targetValueDefault}
                            style={{ cursor: "notAllowed" }}
                            className={[targetValueDefault === EMPTY_VAL && props.unitValue.length !== 0 ? classes.targetAfterBindUnit : '',
                              taskValue !== "" &&
                              targetValue !== BOUNDDATAMSG &&
                              !targetValue.toString().includes(EMPTY_VAL) &&
                              suggestionParamList !== []
                                ? classes.newTargetValueAfterBind
                                : classes.newTargetValueBeforeBind,
                            ]}
                            status={parseStatus(name)}
                            statusMessage={parseStatusMessage(name)}
                            endAdornment={targetValueDefault  !== BOUNDDATAMSG && props.unitValue.length !== 0 && <HvTypography className={classes.targetunit} >{unitTargetValue.label}</HvTypography>}
                            readOnly
                          />
                        )}
                      />
                      </div>
                      </HvTooltip>
                    </HvLabel>
                  </HvGrid>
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
            <HvGrid container>
              <HvGrid item xs={11}>
                <HvButton
                  variant="secondary"
                  startIcon={<Close />}
                  onClick={clearAllClickHandler}
                >
                  {t("ClearAll")}
                </HvButton>
              </HvGrid>
              <HvGrid
                item
                xs={1}
                className={classes.actionBarStyles}
                gap="10px"
              >
                <HvButton
                  id="cancelDataBind"
                  category="ghost"
                  onClick={handleClose}
                >
                  {t("Cancel")}
                </HvButton>
                <HvButton
                  type="submit"
                  id={"data_Binding_submit"}
                  className={classes.createBinding}
                  category="primary"
                >
                  {t("CreateBinding")}
                </HvButton>
              </HvGrid>
            </HvGrid>
          </HvDialogActions>
        </form>
      )}
    </HvDialog>
  );
};

export default React.memo(DataBindingView);

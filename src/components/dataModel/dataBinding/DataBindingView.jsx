import React, {useEffect} from "react";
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
  HvLoading,
  HvTooltip,
  HvOverflowTooltip,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { makeStyles } from "@mui/styles";
import { Controller } from "react-hook-form";
import useDataBinding from "./useDataBinding";
import { ICONS } from "@assets/icons/icons";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import {
  BIND_TASK,
  BIND_PARAM,
  MMT_TASKID,
  MAX_TASK_DESCRIPTION_LENGTH,
  MAX_TASK_NAME_LENGTH,
  MAX_TASK_LENGTH,
  INPUT,
  STRING,
  NO_TAG,
  EMPTY_VAL,
  MARK_SUCCESS
} from "@core/constants";
import { Close } from "@hitachivantara/uikit-react-icons";
import {
  integratorStatus,
  taskNodeTypes,
  taskExecutionStatus,
} from "@core/enums";
import { arresterTaskIdExists } from "@core/utilities/arresterTableUtilities";
import { RemoveValueUnitFromParameter } from "@core/utilities/regex";
import { replaceNulltoItalic } from "@core/utilities/dataModelUtilities";
import PropTypes from "prop-types";
import {HvDropdownWrapper, HvButtonWrapper} from "@core/controls/Wrappers";
import { AccessType, AccessData } from "@core/controlAccessIds";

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
    userSelect: "none",
    paddingRight: 5,
    paddingTop: 5,
    width: 277,
    background: `${theme.hv.palette.accent.acce7}`,
    color: `${theme.hv.palette.atmosphere.atmo5}`,
    textAlign: "right",
    fontWeight: 600,
  },
  newTargetValueAfterBind: {
    userSelect: "none",
    padding: "5px 2px 0px 7px",
    width: 277,
    backgroundColor: `${theme.hv.palette.semantic.sema7}`,
    color: `${theme.hv.palette.atmosphere.atmo5}`,
    textAlign: "right",
    fontWeight: "600",
    textOverflow: "ellipsis",
    overflow: "hidden",
    whiteSpace: "nowrap",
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
  notExecutedNode: {
    borderLeft: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
    paddingLeft: 5,
    display: "flex",
    height: "20px",
  },
  rootTaskDropdown: {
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
  rootParameterDropdown: {
    padding: 5,
    position: "absolute",
    "& .HvDropdownList-listContainer": {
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
  label: {
    padding: "2px 0px 6px 2px",
  },
  labelTask: {
    padding: "5px 0px 2px 2px",
    userSelect: "none",
  },
  drodownBox: {
    width: "277px",
    "& .HvBaseDropdown-headerReadOnly":{
     border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    }
  },
  valueBox: {
    textAlign: "right",
    color: `${theme.hv.palette.atmosphere.atmo5}`,
    padding: "5px 2px 0px 8px",
    width: "260px",
    fontWeight: "600",
    textOverflow: "ellipsis",
    overflow: "hidden",
    whiteSpace: "nowrap",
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
    padding: "18px 0px 6px 10px",
    userSelect: "none",
  },
  targetContenerGrid: {
    borderRadius: "10px",
    padding: "10px",
    border: `1px solid ${theme.hv.palette.accent.acce2}`,
    backgroundColor: `${theme.hv.palette.semantic.sema7}`,
  },
  backgroundColorGrid: {
    borderRadius: "10px",
    padding: "10px",
    border: `1px solid ${theme.hv.palette.accent.acce7}`,
    background: `${theme.hv.palette.accent.acce7}`,
  },
  inputBox: {
    "& .HvBaseInput-input": {
      marginLeft: "7px",
      fontSize: "13px",
      fontWeight: "400",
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
    width: "30px",
    paddingTop: "2px",
  },
  taskInputLabel: {
    padding: "4px 0px 5px 4px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  parameaterInputLabel: {
    maxWidth: "300px",
    padding: "10px 0px 5px 4px",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  disablingText: {
    opacity: 0.4,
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
  NotAvailableStyle: {
    borderLeft: `3px solid ${theme.hv.palette.accent.acce1}`,
    paddingLeft: 5,
    display: "flex",
    height: "20px",
  },
  latestStatus: {
    borderLeft: `3px solid ${theme.hv.palette.semantic.sema1}`,
    paddingLeft: 5,
    display: "flex",
    height: "21px",
  },
  loader: {
    width: 760,
    height: 395,
  },
  createBinding: {
    minWidth: "110px",
  },
  disable: {
    opacity: "0.6",
  },
  valueTooltip: {
    "& .HvTooltip-tooltip": {
      color: `${theme.hv.palette.base.base2}`,
      overflow: "hidden",
      display: "block",
    },
  },
  tooltipValue: {
    maxHeight: "250px",
    overflow: "auto",
  },
  valueInput: {
    display: "flex",
    width: 277,
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    marginLeft: 8,
    height: 30,
    marginBottom: 5,
  },
  valueUnit: {
    width: 65,
    fontWeight: 600,
    padding: "5px 3px 0px 3px",
    color: `${theme.hv.palette.atmosphere.atmo5}`,
  },
  valueInputAfterBind: {
    display: "flex",
    width: 277,
    marginLeft: 8,
    height: 30,
    marginBottom: 5,
  },
  sourceValue: {
    display: "flex",
    width: 277,
  },
  errorDisplay: {
    width: 277,
    marginTop: 8
  },
  stationDisplay: {
    backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
    height: "14px",
    width: "14px",
    lineHeight: "12px",
    fontSize: "8px",
    textAlign:"center",
    border: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
    borderRadius: 1,
    marginTop: "5px",
    marginLeft: "2px"
  },
  highlightDisplay:{
    border: "10px",
    lineHeight: "12px",
    width: "3px",
    height: "16px",
    marginTop: "-1px",
    backgroundColor: `${theme.hv.palette.atmosphere.atmo5}`
  },
  bindedStationDisplay: {
    height: 14,
    width: 14,
    marginLeft: "2px",
    textAlign: "center",
    marginTop: "-1px",
    fontSize: "10px",
    lineHeight: "14px",
    backgroundColor: `${theme.hv.palette.atmosphere.atmo4}`,
    borderRadius: 1,
    "& .HvTypography-normalText": {
      fontSize: "10px",
      fontWeight: 400,
      lineHeight: "14px"
    }
  },
  loaderDisplay: {
    padding: "0 2px 0 2px"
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
    isParamDropDownOpen,
    loading,
    resourceIntLoading,
    guiUnit,
    paramId,
    targetNodeStation,
    workSpaceSliceInfo,
    handleTaskDropdownToggle,
    toggleCheck,
    isParameterDropdownOpen,
    buttonLoader,
    selectedTaskId
  } = useDataBinding(props);
  const TaskControlIcon = ({ Status, label, type, disabledTask,id }) => {
   const status = Status 
   const nodeExcutionStyle = `${(status === integratorStatus.Outdated || 
    status === integratorStatus.Available)
    ? classes.outdatedStyle
    : status === integratorStatus.Latest
    ? classes.latestStatus
    : status === integratorStatus.NotAvailable
    ? classes.NotAvailableStyle
    : classes.notExecutedNode}`;

    useEffect(() => {
      // Setting autocomplete attributes dynamically
      const taskInput = document.getElementById('nodeTask-values-search-input');
      const parameterInput = document.getElementById('taskParameter-values-search-input');
      
      if (taskInput) taskInput.setAttribute('autocomplete', 'off');
      if (parameterInput) parameterInput.setAttribute('autocomplete', 'off');
    }, []);
     
    const stationShortName = workSpaceSliceInfo?.reactFlowInstance?.getNode(id)?.data?.station;
      return(
      <div>
        <div
          className={`${
            Status === MARK_SUCCESS
              ? classes.excutedNode
              : nodeExcutionStyle
          } ${disabledTask ? classes.disablingText : ""}`}
        >
          <span>
            {
              <img
                alt=""
                src={
                  type === taskNodeTypes.integrator
                    ? ICONS.INTEGRATERNODES
                    : ICONS.COMPUTINGTASK
                }
                className={classes.allInputIcon}
              />
            }
          </span>
          <span >
            {stationShortName  !== undefined && stationShortName !== NO_TAG  && <HvTypography className={classes.stationDisplay} variant="normalText">
              {stationShortName}
            </HvTypography>}
          </span>
          <HvTooltip
            title={
              label?.length >= MAX_TASK_NAME_LENGTH && (
                <div className={classes.tooltipValue}>
                  <HvTypography>{label}</HvTypography>
                </div>
              )
            }
          >
            <HvTypography className={classes.taskInputLabel}>
              {label}
            </HvTypography>
          </HvTooltip>
        </div>
      </div>
    );
  };
  const ParameaterControlIcon = ({ label, type, disabled }) => {
    return (
      <div
        style={{ display: "flex" }}
        className={disabled ? classes.disable : ""}
      >
        <span>
          {type === INPUT ? (
            <img alt="" src={ICONS.INPUTICON} className={classes.paraInputIcon} />
          ) : (
            <img alt="" src={ICONS.OUTPUTICON} className={classes.paraInputIcon} />
          )}
        </span>
        <HvTooltip
          title={
            label?.length >= MAX_TASK_NAME_LENGTH && (
              <div className={classes.tooltipValue}>
                <HvTypography
                  className={classes.parameaterInputLabel}
                  dangerouslySetInnerHTML={{
                    __html: replaceNulltoItalic(label),
                  }}
                ></HvTypography>
              </div>
            )
          }
          classes={{ popper: classes.valueTooltip }}
        >
          <HvTypography
            className={classes.parameaterInputLabel}
            dangerouslySetInnerHTML={{
              __html: replaceNulltoItalic(label),
            }}
          ></HvTypography>
        </HvTooltip>
      </div>
    );
  };

  const suggestionData = (suggestionList) => {
    return suggestionList.map((arr) => {
        let isDisabled =
          arr?.status === taskExecutionStatus.Uninitialized ||
          ((arr?.status === taskExecutionStatus.NotSaved ||
            arr?.status === undefined) &&
            (arresterTaskIdExists(arr?.groupID) || MMT_TASKID?.includes(arr?.taskId)))
        return {
          id: arr.id,
          label: (
            <TaskControlIcon
              type={arr?.type}
              Status={arr?.status}
              label={arr?.label}
              id= {arr.id}
              disabledTask={isDisabled}
            />
          ),
          taskId: arr?.taskId,
          status: arr?.status,
          groupID: arr?.groupID,
          selected: selectedTaskId === arr?.id,
          searchValue: arr?.label?.trim(),
          type: arr?.type?.toString()?.trim(),
          disabled: isDisabled,
        };
      });
  };
  const suggestionParamListData = (suggestionParamList) => {
    return suggestionParamList.map((arr) => {
      return {
        label: (
          <ParameaterControlIcon
            label={
              !isParamDropDownOpen
                ? arr?.label
                    .replace(RemoveValueUnitFromParameter, "")
                    ?.replace(/\s+/g, " ")
                    ?.trim()
                : arr?.label
            }
            type={arr?.type}
            disabled={arr?.disabled}
          />
        ),
        value: arr?.value,
        value_type: arr?.value_type,
        selected: paramId === arr?.index,
        disabled: arr?.disabled,
        searchValue: arr?.label?.trim(),
        id: arr?.index,
        origin: arr?.type,
      };
    });
  };
  let taskData = props.taskLabel;
  let unitTargetValue = props?.unitValue.find((item) => item.selected === true);

  const formatInputData = (value) => {
    return value.replace(/(null)/g, "<i>$1</i>");
  };
  const formattedValue = formatInputData(targetValue);
  const isLoading = loading || isTaskLoading || resourceIntLoading;
  const isTargetValueNull = targetValue === null || targetValue === "null" 
  const typeValue = props?.valueType === STRING
  const targetValueNullCheck = !(isTargetValueNull || typeValue)
  const arrayTypeCheck = Array.isArray(suggestionParamList) 
  const paramListLength = suggestionParamList.length === 0
  const unitValueLength = props.unitValue.length !== 0
  const bindingItemDataguiunit = props.bindingItemData?.guiunit?.value !==undefined
  const validGuiUnit = guiUnit !== EMPTY_VAL ? guiUnit : "";
  const unitToDisplay = arrayTypeCheck && paramListLength ? "" : validGuiUnit;
  let isAggregator;
  if(props?.isAggregator){
    isAggregator=ICONS.INTEGRATOR
  }                             
  else{ 
    isAggregator=ICONS.COMPUTINGTASK
  }

  let taskParamValueIcon;
  let taskParamValueTargetClass;
  let taskParamValueInputClass;
  let taskParamValueAfterInputClass;
  let taskParamValueNewTargetClass;
  if(taskValue !== "" && paramValue !== ""){
    taskParamValueIcon = ICONS.ATSIGNBLUECOLOR
    taskParamValueTargetClass = classes.targetContenerGrid
    taskParamValueInputClass = classes.inputBoxAfterBind 
    taskParamValueAfterInputClass = classes.valueInputAfterBind 
    taskParamValueNewTargetClass = classes.newTargetValueAfterBind 
  }
  else{
    taskParamValueIcon = ICONS.ATSIGN
    taskParamValueTargetClass = classes.backgroundColorGrid
    taskParamValueInputClass = classes.inputBox
    taskParamValueAfterInputClass = classes.valueInput
    taskParamValueNewTargetClass = classes.newTargetValueBeforeBind
  }
 
  let dataValue;
  if (unitValueLength){
   dataValue= unitTargetValue?.label
  }
  else if(bindingItemDataguiunit){ 
    dataValue = props.bindingItemData?.guiunit?.value
    } 
  else { 
    dataValue = "" 
  }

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
        customIcon={<img alt="" src={ICONS.BINDTITLE} />}
        className={classes.titleStyle}
      >
        {`${t("BindingTitle")}${props.title}`}
      </HvDialogTitle>
      {isLoading ? (
        <HvLoading className={classes.loader} />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
          <HvDialogContent className={classes.contentStyle}>
            <div className={classes.unitConversionStyle}>
              <HvTypography  id="sourceBtn"variant="xxsTitle" style={{ flexGrow: 3 }}>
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
                    className={classes.label}
                  >
                    <Controller
                      name={BIND_TASK}
                      control={control}
                      render={({ field: { name } }) => (
                        <HvDropdownWrapper accessId ={AccessData.nodeTask.accessId} accessType={AccessType.readOnly} andAccess = {isParameterDropdownOpen}
                          maxHeight={250}
                          name={name}
                          placeholder={t("Select_Task")}
                          className={classes.drodownBox}
                          id={"nodeTask"}
                          classes={{ rootList: classes.rootTaskDropdown }}
                          values={suggestionData(suggestionList)}
                          onChange={handleTaskChange}
                          status={parseStatus(name)}
                          showSearch
                          statusMessage={parseStatusMessage(name)}
                          onToggle={(e, isOpen) => handleTaskDropdownToggle(isOpen)} // Toggle task dropdown state
                          singleSelectionToggle={false}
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
                        <div>
                          <HvDropdownWrapper accessId ={AccessData.taskParameter.accessId} accessType={AccessType.enablement} andAccess={taskValue !== "" && !suggestionParamList.length}
                            maxHeight={200}
                            name={name}
                            placeholder={t("Select_Parameter")}
                            id={"taskParameter"}
                            values={suggestionParamListData(
                              suggestionParamList
                            )}
                            onToggle={(e, open) => toggleCheck(e, open)}
                            singleSelectionToggle={false}
                            onChange={handleParamChange}
                            status={parseStatus(name)}
                            showSearch
                            statusMessage={parseStatusMessage(name)}
                            className={`${classes.drodownBox}`}
                            classes={{ rootList: classes.rootParameterDropdown }}
                          />
                          {taskValue !== "" && !suggestionParamList.length && (
                            <div className={`${classes.targetValueStyle} ${classes.errorDisplay}`}>
                              <img alt="" src={ICONS.INFORMATION}></img>
                              <HvTypography>
                                {t("NoParameterAvailable")}
                              </HvTypography>
                            </div>
                          )}
                        </div>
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
                      <HvTooltip
                        classes={{ popper: classes.valueTooltip }}
                        title={
                          targetValue.length > MAX_TASK_DESCRIPTION_LENGTH && (
                            <div className={classes.tooltipValue}>
                              <HvTypography>{targetValue}</HvTypography>
                            </div>
                          )
                        }
                      >
                        <div className={classes.sourceValue}>
                          <div
                            dangerouslySetInnerHTML={{
                              __html: formattedValue,
                            }}
                            className={`${classes.valueBox}`}
                          ></div>
                          {targetValueNullCheck && (
                            <HvTypography className={classes.valueUnit}>
                              <HvOverflowTooltip                                              
                                data={unitToDisplay}                               
                              />
                            </HvTypography>
                          )}
                        </div>
                      </HvTooltip>
                    </HvLabel>
                  </HvGrid>
                </HvGrid>
              </HvGrid>
              <HvGrid container xs={2} spacing={0}>
                <img
                  alt=""
                  style={{ paddingLeft: "20px" }}
                  src={taskParamValueIcon}
                />
              </HvGrid>
              <HvGrid
                container
                xs={5}
                spacing={0}
                className={taskParamValueTargetClass}
                readOnly={true}
              >
                <HvGrid item spacing={1} xs={6}>
                  <HvLabel
                    id="taskLabel"
                    label={t("TaskMandatory")}
                    className={classes.labelTask}
                  >
                    <HvTooltip
                      title={
                        taskData?.length > MAX_TASK_LENGTH && (
                          <HvTypography>{taskData}</HvTypography>
                        )
                      }
                    >
                      <div>
                        <HvInput
                          startAdornment={
                            <>
                            <div className= {classes.highlightDisplay}></div>
                            <img
                              alt=""
                              src={isAggregator}
                              className={classes.allInputIcon}
                            />
                            {targetNodeStation && targetNodeStation !== NO_TAG  && <HvTypography  className={classes.bindedStationDisplay} >
                                {targetNodeStation}
                              </HvTypography> }
                            </>
                          }
                          value={taskData}
                          readOnly={true}
                          className={taskParamValueInputClass}
                          inputProps={{ autoComplete: "off" }}
                        />
                      </div>
                    </HvTooltip>
                  </HvLabel>
                  <HvLabel
                    label={t("ParameterMandatory")}
                    className={classes.newLabelParameter}
                  >
                    <HvTooltip
                      title={
                        props.title?.length > MAX_TASK_LENGTH && (
                          <HvTypography>{props.title}</HvTypography>
                        )
                      }
                    >
                       <div>
                    <HvInput
                      startAdornment={
                        <img
                          alt=""
                          src={ICONS.INPUTICON}
                          className={classes.paraInputIcon}
                        />
                      }
                      value={props.title}
                      readOnly={true}
                      className={taskParamValueInputClass}
                      inputProps={{ autoComplete: "off" }}
                    />
                    </div>
                    </HvTooltip>
                  </HvLabel>
                </HvGrid>
                <HvGrid container spacing={1}>
                  <HvGrid xs={6}>
                    <HvLabel
                      id="valueLabel"
                      label={t("Value")}
                      className={classes.newLabelValue}
                    >
                      <HvTooltip
                        classes={{ popper: classes.valueTooltip }}
                        title={
                          targetValue.length > MAX_TASK_DESCRIPTION_LENGTH && (
                            <div className={classes.tooltipValue}>
                              <HvTypography>{`${targetValue}`}</HvTypography>
                            </div>
                          )
                        }
                      >
                        <div
                          className={`${taskParamValueAfterInputClass}`}
                        >
                          <div
                            dangerouslySetInnerHTML={{
                              __html: `${formattedValue}`,
                            }}
                            className={` ${taskParamValueNewTargetClass}`}
                          ></div>
                          <HvTypography className={classes.valueUnit}>
                            <HvOverflowTooltip
                              data={`${dataValue}`}
                            />
                          </HvTypography>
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
                  <img alt="" src={ICONS.INFORMATION}></img>
                  <HvTypography>{t("UnitMismatchMessage")}</HvTypography>
                </div>
              )}

              {taskValue !== "" && paramValue?.includes(null) && (
                <div
                  id={"target-value-text"}
                  className={classes.targetValueStyle}
                >
                  <img alt="" src={ICONS.INFORMATION}></img>
                  <HvTypography id={"no-value-text"}>
                    {t("NoValue")}
                  </HvTypography>
                </div>
              )}
            </div>
          </HvDialogContent>
          <HvDialogActions className={classes.actionStyle}>
            <HvGrid container>
              <HvGrid item xs={11}>
                <HvButtonWrapper accessId ={AccessData.nodeTask.accessId} accessType={AccessType.enablement}
                  variant="secondary"
                  startIcon={<Close />}
                  onClick={clearAllClickHandler}
                  id="clearAllBindingBtn"
                >
                  {t("ClearAll")}
                </HvButtonWrapper>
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
                <HvButtonWrapper accessId ={AccessData.nodeTask.accessId} accessType={AccessType.enablement} andAccess={taskValue !== "" && !suggestionParamList.length}
                  type="submit"
                  id={"data_Binding_submit"}
                  className={classes.createBinding}
                  category="primary"
                  startIcon={
                    buttonLoader && (
                      <HvLoading
                        small
                        color="white"
                        className={classes.loaderDisplay}
                      ></HvLoading>
                    )
                  }
                >
                  {!buttonLoader && t("CreateBinding")}
                </HvButtonWrapper>
              </HvGrid>
            </HvGrid>
          </HvDialogActions>
        </form>
      )}
    </HvDialog>
  );
};

DataBindingView.propTypes = {
  taskLabel: PropTypes.string,
  title: PropTypes.string,
  Status: PropTypes.string,
  label: PropTypes.string,
  type: PropTypes.string,
  disabledTask: PropTypes.bool,
  openDataBindingDialog: PropTypes.bool,
  valueType: PropTypes.string,
  isAggregator: PropTypes.bool,
  bindingItemData: PropTypes.object,
  unitValue : PropTypes.object
};

export default React.memo(DataBindingView);

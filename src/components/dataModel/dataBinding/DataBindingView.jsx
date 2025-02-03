import React from "react";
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
import { Controller } from "react-hook-form";
import useDataBinding from "./useDataBinding";
import { ICONS } from "@assets/icons/icons";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import {
  BIND_TASK,
  BIND_PARAM,
  MAX_TASK_DESCRIPTION_LENGTH,
  MAX_TASK_NAME_LENGTH,
  MAX_TASK_LENGTH,
  INPUT,
  STRING,
  NO_TAG,
  EMPTY_VAL,
} from "@core/constants";
import { Close } from "@hitachivantara/uikit-react-icons";
import {
  taskExecutionStatus,
} from "@core/enums";
import { RemoveValueUnitFromParameter } from "@core/utilities/regex";
import { replaceNulltoItalic } from "@core/utilities/dataModelUtilities";
import PropTypes from "prop-types";
import {HvDropdownWrapper, HvButtonWrapper} from "@core/controls/Wrappers";
import { AccessType, AccessData } from "@core/controlAccessIds";
import styles from "./styles";
import { getNodeIcon } from "@pages/Utilities/getNodeIcon";
import TaskControlIcon from "./TaskControlIcon";

const DataBindingView = (props) => {
  const { t } = useTranslation();
  const classes = styles;
  const appStyles = defaultAppStyles;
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
    selectedTaskId,
    selectedNodeData
  } = useDataBinding(props);

  const ParameaterControlIcon = ({ label, type, disabled }) => {
    return (
      <div
        style={{ display: "flex" }}
        className={disabled ? `${classes.paramListContainer} ${classes.disable}` : classes.paramListContainer}
      >
        <span className={classes.paramLogo}>
          {type === INPUT ? (
            <img alt="input-icon" src={ICONS.INPUTICON} className={classes.paraInputIcon} />
          ) : (
            <img alt="output-icon" src={ICONS.OUTPUTICON} className={classes.paraInputIcon} />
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
          arr?.status === taskExecutionStatus.Uninitialized 
        return {
          id: arr.id,
          label: (
            <TaskControlIcon
              type={arr?.type}
              Status={arr?.status}
              label={arr?.label}
              id= {arr.id}
              nodeIcon={arr?.node_icon}
              disabledTask={isDisabled}
              workSpaceSliceInfo={workSpaceSliceInfo}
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
      >
        <HvTypography variant="label">
          {`${t("DataBinding.BindingTitle")}${props.title}`}
        </HvTypography>
      </HvDialogTitle>
      {isLoading ? (
        <HvLoading className={classes.loader} />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
          <HvDialogContent className={classes.contentStyle}>
            <div className={classes.unitConversionStyle}>
              <HvTypography  id="sourceBtn"variant="xxsTitle" style={{ flexGrow: 3 }}>
                {t("DataBinding.Source")}
              </HvTypography>
              <HvTypography variant="xxsTitle" style={{ flexGrow: 2 }}>
                {t("Global.Target")}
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
                    label={t("DataBinding.TaskMandatory")}
                    className={classes.label}
                  >
                    <Controller
                      name={BIND_TASK}
                      control={control}
                      render={({ field: { name } }) => (
                        <HvDropdownWrapper
                          accessId={AccessData.nodeTask.accessId}
                          accessType={AccessType.readOnly}
                          andAccess={isParameterDropdownOpen}
                          name={name}
                          placeholder={t("Placeholders.Select_Task")}
                          className={classes.drodownBox}
                          id={"nodeTask"}
                          classes={{ rootList: classes.rootTaskDropdown }}
                          values={suggestionData(suggestionList)}
                          onChange={handleTaskChange}
                          status={parseStatus(name)}
                          showSearch
                          statusMessage={parseStatusMessage(name)}
                          onToggle={(e, isOpen) =>
                            handleTaskDropdownToggle(isOpen)
                          } // Toggle task dropdown state
                          singleSelectionToggle={false}
                        />
                      )}
                    />
                  </HvLabel>
                  <HvLabel
                    id="parameterLabel"
                    label={t("DataBinding.ParameterMandatory")}
                    className={classes.labelParameter}
                  >
                    <Controller
                      name={BIND_PARAM}
                      control={control}
                      render={({ field: { name } }) => (
                        <div>
                          <HvDropdownWrapper
                            accessId={AccessData.taskParameter.accessId}
                            accessType={AccessType.enablement}
                            andAccess={
                              taskValue !== "" && !suggestionParamList.length
                            }
                            name={name}
                            placeholder={t("Placeholders.Select_Parameter")}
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
                            classes={{
                              rootList: classes.rootParameterDropdown,
                            }}
                          />
                          {taskValue !== "" && !suggestionParamList.length && (
                            <div
                              className={`${classes.targetValueStyle} ${classes.errorDisplay}`}
                            >
                              <img alt="" src={ICONS.INFORMATION}></img>
                              <HvTypography>
                                {t("DataBinding.NoParameterAvailable")}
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
                      label={t("DataBinding.Value")}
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
                              <HvOverflowTooltip data={unitToDisplay} />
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
                    label={t("DataBinding.TaskMandatory")}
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
                              <div className={classes.highlightDisplay}></div>
                              <img
                                alt=""
                                src={getNodeIcon(selectedNodeData?.taskDetails?.node_icons, selectedNodeData?.nodeDetails?.type)}
                                className={classes.allInputIcon}
                              />
                              {targetNodeStation &&
                                targetNodeStation !== NO_TAG && (
                                  <HvTypography
                                    className={classes.bindedStationDisplay}
                                  >
                                    {targetNodeStation}
                                  </HvTypography>
                                )}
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
                    label={t("DataBinding.ParameterMandatory")}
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
                      label={t("DataBinding.Value")}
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
                        <div className={`${taskParamValueAfterInputClass}`}>
                          <div
                            dangerouslySetInnerHTML={{
                              __html: `${formattedValue}`,
                            }}
                            className={` ${taskParamValueNewTargetClass}`}
                          ></div>
                          <HvTypography className={classes.valueUnit}>
                            <HvOverflowTooltip data={`${dataValue}`} />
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
                  <HvTypography>{t("DataBinding.UnitMismatchMessage")}</HvTypography>
                </div>
              )}

              {taskValue !== "" && paramValue?.includes(null) && (
                <div
                  id={"target-value-text"}
                  className={classes.targetValueStyle}
                >
                  <img alt="" src={ICONS.INFORMATION}></img>
                  <HvTypography id={"no-value-text"}>
                    {t("DataBinding.NoValue")}
                  </HvTypography>
                </div>
              )}
            </div>
          </HvDialogContent>
          <HvDialogActions className={classes.actionStyle}>
            <HvGrid container>
              <HvGrid item xs={11}>
                <HvButtonWrapper
                  accessId={AccessData.nodeTask.accessId}
                  accessType={AccessType.enablement}
                  variant="secondaryGhost"
                  startIcon={<Close />}
                  onClick={clearAllClickHandler}
                  id="clearAllBindingBtn"
                >
                  {t("Buttons.ClearAll")}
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
                  variant="secondaryGhost"
                  onClick={handleClose}
                >
                  {t("Buttons.Cancel")}
                </HvButton>
                <HvButtonWrapper
                  accessId={AccessData.nodeTask.accessId}
                  accessType={AccessType.enablement}
                  andAccess={taskValue !== "" && !suggestionParamList.length}
                  type="submit"
                  id={"data_Binding_submit"}
                  variant="primary"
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
                  {!buttonLoader && t("Buttons.CreateBinding")}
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
  type: PropTypes.string,
  openDataBindingDialog: PropTypes.bool,
  valueType: PropTypes.string,
  bindingItemData: PropTypes.object,
  unitValue : PropTypes.object,
  label: PropTypes.string,
};

export default React.memo(DataBindingView);

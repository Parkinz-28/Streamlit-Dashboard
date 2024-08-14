import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { makeStyles } from "@mui/styles";
import {
  HvDropdown,
  HvInput,
  HvTypography,
  HvWarningText,
  HvButton,
  HvTooltip,
  HvOverflowTooltip
} from "@hitachivantara/uikit-react-core";
import { Favorite, Info } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";

import useArresterTable from "../useArresterTable";
import { setIsDirtyArresterTable } from "@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import {
  CONFIG_TYPE,
  NAME,
  SYMMETRICAL_ASYMMETRICAL_ARRESTER,
  DISABLED_ARRESTORS,
  EMPTY_VAL,
  BINDING_ICON_ARRESTER_GROUP_KEY,
  AMPERSAND,
  FLOAT,
  DROPDOWN
} from "@core/constants";
import { ICONS } from "@assets/icons/icons";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import DataBindingView from "@components/dataModel/dataBinding/DataBindingView";
import EditDataBindingPopup from "@components/dataModel/dataBinding/EditDataBindingPopup";
import { resolveAlias } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import { replaceNulltoItalic, getParsedValues } from "@core/utilities/dataModelUtilities";
import PropTypes from "prop-types";

const useStyles = makeStyles((theme) => ({
  autoBindContainer: {
    display: "flex",
    justifyContent: "end",
  },
  autoBindButton: {
    margin: "5px 8px 0px 10px",
    border: `1px solid ${theme.hv.palette.accent.acce1}`,
    width: "117px"
  },
  IconStyle: {
    margin: "0px 5px",
  },
  displayFirstTable: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    height: 440,
    marginBottom: 10,
  },
  displayItems: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    padding: "4px 8px",
    justifyContent: "space-between",
    gap: 4,
    "&:hover": {
      "& $displayOnHover": {
        visibility: "visible",
      },
    },
  },
  displayName: {
    "& .HvTypography-normalText": {
      marginLeft: 10,
    },
  },
  rightBase: {
    width: "55%",
    height: 34,
  },
  rightBaseBorder: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    border: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
    borderRadius: 2,
    "&[data-error='true']": {
      border: `1px solid ${theme.hv.palette.semantic.sema4}`,
    },
  },
  leftBase: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 3,
    width: 200,
    height: 32,
  },
  input: {
    display: "flex",
    flexDirection: "row",
    width: "100%",
    height: 33,
  },
  inputStyle: {
    width: "100%",
    justifyContent: "flex-end",
    marginLeft: 0,
    padding: "2px 7px",
    color: `${theme.hv.palette.accent.acce1}`,
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
      backgroundColor: "none",
    },
    "& .HvBaseInput-input": {
      textAlign: "right",
      marginLeft: 5,
      marginRight: 5,
    },
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        height: 26,
      },
    },
  },
  displayOnHover: {
    cursor: "pointer",
    visibility: "hidden",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  },
  guiUnitStyle: {
    padding: 2,
    height: 21,
    marginRight: 6,
  },
  dropDownStyle: {
    "& .HvBaseDropdown-header": {
      border: "none",
      height: "32px",
    },
  },
  singleDropDownStyle: {
    "& .HvBaseDropdown-header": {
      border: "none",
      height: "32px",
    },
  },
  valueWithoutUnitStyle: {
    display: "flex",
    flexDirection: "row",
    width: "100%",
    height: 32,
  },
  warningStyle: {
    marginLeft: 245,
    "& .HvWarningText-topBorder": {
      borderTop: 0,
      margin: 0,
    },
  },
  opacityClass: {
    opacity: "0.5",
  },
  bindingBtnStyle: {
    textDecoration: "none",
    height: 33,
    width: 33,
    padding: '0px 5px',
    display: "flex",
    alignContent: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    fontSize: "small",
    flex: "auto",
    background: theme.hv.palette.semantic.sema7,
  },
  bindingTextStyles: {
    width: "100%",
    background: theme.hv.palette.semantic.sema7,
    height: "33px",
    textDecoration: "none",
    fontSize: "small",
    textAlign: "right",
    paddingTop: "8px",
    paddingRight: "12px"
  },
  bindingFontStyle: {
    fontStyle: "italic",
    textAlign: "right",
    paddingRight: 15
  },
  bindingInput: {
    display: "flex",
    flexDirection: "row",
    width: "180px",
    height: 32,
  },
  disabledBinding: {
    opacity: "0.4",
  },
}));

const FirstTableSelector = (props) => {
  const { t } = useTranslation();
  const appStyles = defaultAppStyles();
  const styling = useStyles();
  const dispatch = useDispatch();
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const {displayEdit, closingBindingPopup, parameters, updateValuetoJSON, openDataBindingPopup, bindingIconClickHandler, unitValue,
    setUnitValue, sourceNodeName, setSourceNodeName, bindingItemData,
    setBindingItemData,
    setOpenDataBindingPopup, boundDataCallBack, resolveBoundedPath, handleBindingRightClick, anchorEl,
    setAnchorEl, onEditBindingHandler, onDeleteBindingHandler, boundedPath, handleBindingNavigation, openNavigateConfirmationDialog, setNavigateOpenConfirmationDialog, selectedTaskNodeDetails, isMMTNode, tempInputMetaData,initArresterInputData, autoBindClickHandler } = useArresterTable(props);
  const isElligibleForBinding = (groupKey) => {
    return BINDING_ICON_ARRESTER_GROUP_KEY.includes(groupKey);
  }

  const renderDisabledBinding = (item) => {
   return isElligibleForBinding(item?.groupKey) ? (
     <HvButton
       category="ghost"
       disabled={DISABLED_ARRESTORS.includes(props?.taskID) ? true : false}
       icon
       onClick={() => bindingIconClickHandler(item)}
       className={
         DISABLED_ARRESTORS.includes(props?.taskID)
           ? styling.disabledBinding
           : ""
       }
       focusVisibleClassName={appStyles.bindingButtonShadowStyles}
     >
       {!isViewerRole && <img alt="" src={ICONS.BIND} />}
     </HvButton>
   ) : null;
  }
    return (
    <div className={styling.displayFirstTable}>
      <div className={styling.autoBindContainer}>
        <HvButton
          id="autobind-btn"
          variant="secondary"
          className={styling.autoBindButton}
          onClick={() => {
            autoBindClickHandler();
          }}
          disabled={props.isProjectArchived || isViewerRole}
          startIcon={
            <img
              alt=""
              src={
                ICONS.AUTOBIND
              }
              className={styling.IconStyle}
            />
          }
        >
          {t("AutoBind")}
        </HvButton>
      </div>
      {parameters && parameters?.map((item, index) => (
        <>
          <div className={styling.displayItems}>
            <div className={styling.leftBase}>
              <HvTypography id={`${item.displayName}-label`} className={styling.displayName}>
                {item.displayName}
              </HvTypography>
              <div style={{ visibility: "hidden" }}>
                <Favorite iconSize="S" style={{ margin: 2 }} />
                <Info iconSize="S" style={{ margin: 2 }} />
              </div>
            </div>
            <div className={styling.rightBase}>
              <div
                className={styling.rightBaseBorder}
                data-error={
                  item?.errors?.length > 0
                }
              >
                {item?.value?.ui_type === DROPDOWN && item.groupKey === CONFIG_TYPE &&
                      SYMMETRICAL_ASYMMETRICAL_ARRESTER.includes(props?.taskID) ? (
                <div className={styling.valueWithoutUnitStyle}>
                  <HvInput
                    type="text"
                    className={styling.inputStyle}
                    value={initArresterInputData[item.groupKey].value}
                    disableClear={true}
                    inputProps={{ autoComplete: "off" }}
                    readOnly={(props.isProjectArchived && isViewerRole)|| item.groupKey === CONFIG_TYPE}
                  ></HvInput>
                </div>
                ):
                item?.value?.ui_type === DROPDOWN && (
                  <HvDropdown
                    className={styling.singleDropDownStyle}
                    singleSelectionToggle={false}
                    value={initArresterInputData[item.groupKey].value}
                    values={
                      item?.value?.options?.map((option) => {
                        return {
                          label: option,
                          selected: option === initArresterInputData[item.groupKey].value,
                          value: option,
                        };
                      })
                    }
                    readOnly={props.isProjectArchived || isViewerRole}
                    onChange={(e) => {
                      const value = e?.value;
                      updateValuetoJSON(
                        item?.groupKey,
                        value,
                        "value",
                        index
                      );
                      dispatch(setIsDirtyArresterTable(true));
                    }}
                    hasTooltips={true}
                  />
                )}
                {
                  isElligibleForBinding(item?.groupKey) && initArresterInputData[item.groupKey].isBinding ?

                    (
                      <HvTooltip
                        className={`${styling.bindingBtnStyle}`}
                        title={
                          <HvTypography dangerouslySetInnerHTML={{ __html: (replaceNulltoItalic(resolveBoundedPath(initArresterInputData[item.groupKey].value))) }} />
                        }
                      >
                        <HvTypography
                          variant="link"
                          onContextMenu={(evt) => {
                            handleBindingRightClick(evt, initArresterInputData, item);
                          }}
                          onClick={() => {
                            handleBindingNavigation(initArresterInputData[item.groupKey]?.value);
                          }}
                        >
                          {AMPERSAND}
                        </HvTypography>
                      </HvTooltip>
                    )
                    : renderDisabledBinding (item)
                }
                {
                  isElligibleForBinding(item?.groupKey) && initArresterInputData[item.groupKey].isBinding ?
                    (
                      <div
                        className={styling.input}
                      >
                        <HvTypography
                          variant="link"
                          className={`${styling.bindingTextStyles} ${resolveAlias(initArresterInputData[item.groupKey].value, tempInputMetaData?.aliases) === EMPTY_VAL || resolveAlias(initArresterInputData[item.groupKey].value, tempInputMetaData?.aliases) === null ? styling.bindingFontStyle : ""}`}
                        >
                          <HvOverflowTooltip
                            data={resolveAlias(initArresterInputData[item.groupKey].value, tempInputMetaData?.aliases) === 'null' || resolveAlias(initArresterInputData[item.groupKey].value, tempInputMetaData?.aliases) === null ? EMPTY_VAL : resolveAlias(initArresterInputData[item.groupKey].value, tempInputMetaData?.aliases)}
                          />
                        </HvTypography>
                      </div>
                    )
                    :
                    item?.value?.ui_type === "Textbox" &&
                    (
                      <div
                        className={
                          item?.guiunit
                            && styling.input
                            || styling.valueWithoutUnitStyle
                        }
                      >
                        <HvInput
                          type="text"
                          className={styling.inputStyle}
                          value = {initArresterInputData[item.groupKey].value}
                          onChange={(event) => {
                            updateValuetoJSON(
                              item?.groupKey,
                              event.target.value,
                              "value",
                              index
                            );
                          }}
                          disableClear={true}
                          inputProps={{ autoComplete: "off" }}
                          onBlur={(e) => {
                            let parsedValue =  getParsedValues(e?.target?.value);
                            updateValuetoJSON(
                              item?.groupKey,
                              parsedValue,
                              "value",
                              index
                            );
                            dispatch(setIsDirtyArresterTable(true));
                          }}
                          readOnly={ props.isProjectArchived  || item.groupKey === NAME || isViewerRole}
                        ></HvInput>
                      </div>
                    )}
                {item?.guiunit && item?.value && (
                  <HvTypography className={styling.guiUnitStyle}>
                    {item?.guiunit?.value}
                  </HvTypography>
                )}
              </div>
            </div>
          </div>
          <>
            {!props.isProjectArchived && !isViewerRole && item?.errors && item?.errors.length > 0 && (
              <div
                className={styling.warningStyle}
                data-length={item?.errors[0].length}
              >
                <HvWarningText isVisible={true}>
                  {item?.errors[0]}
                </HvWarningText>
              </div>
            )}
          </>
        </>
      ))}
      {openDataBindingPopup && (
        <DataBindingView
          openDataBindingDialog={openDataBindingPopup}
          setOpenDataBindingDialog={setOpenDataBindingPopup}
          unitValue={unitValue}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          title={bindingItemData?.groupKey}
          isAggrigator={false}
          isMMT={isMMTNode}
          taskLabel={selectedTaskNodeDetails?.data?.label}
          targetTaskId={selectedTaskNodeDetails?.data.taskId}
          boundDataCallBack={boundDataCallBack}
          aliasesData={tempInputMetaData}
          isFirstTableSelector={true}
          valueType={FLOAT}
        />
      )}
      <EditDataBindingPopup
        displayEdit={displayEdit}
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        id="popper"
        bindingItemData={bindingItemData}
        setOpenDataBindingDialog={setOpenDataBindingPopup}
        path={boundedPath}
        modelData={props.modelData}
        handleIsDirty={() => { }}
        inputMetaData={tempInputMetaData}
        onEdit={onEditBindingHandler}
        onDelete={onDeleteBindingHandler}
        taskLabel={selectedTaskNodeDetails?.data?.label}
        targetTaskId={selectedTaskNodeDetails?.data.taskId}
      />
      {
        openNavigateConfirmationDialog && (
          <ConfirmationDialogView
            confirmationMsg={openNavigateConfirmationDialog}
            setConfirmationMsg={setNavigateOpenConfirmationDialog}
            onConfirmation={() => {
              closingBindingPopup('');
            }}
            messageId={t("FormulaDialogClosingMessage")}
          />
        )}
    </div>
  );
}

FirstTableSelector.propTypes={
  isProjectArchived: PropTypes.bool,
  taskID: PropTypes.number
}
export default React.memo(FirstTableSelector);
import React from "react";
import { useDispatch } from "react-redux";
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
import { setIsDirtyArresterTable } from "pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import {
  CONFIG_TYPE,
  NAME,
  SYMMETRICAL_ASYMMETRICAL_ARRESTER,
  UC,
  CCOV,
  AUX_DC_YP_ARRESTOR_GROUP_IDS,
  EMPTY_VAL
} from "core/constants";
import { ICONS } from "assets/icons/icons";
import { defaultAppStyles } from "core/themes/defaultAppStyles";
import DataBindingView from "components/dataModel/dataBinding/DataBindingView";
import EditDataBindingPopup from "components/dataModel/dataBinding/EditDataBindingPopup";
import { AMPERSAND } from "core/constants";
import { resolveAlias } from "pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import ConfirmationDialogView from "components/confirmationDialog/ConfimationDialogView";
import { parameterFilterRuleType } from "core/enums";
import { sanitize } from 'dompurify';
import {replaceNulltoItalic, getParsedValues} from "core/utilities/dataModelUtilities";

const useStyles = makeStyles((theme) => ({
  displayFirstTable: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    height: 440,
    marginTop: 10,
    marginBottom: 10,
  },
  displayItems: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    padding: "4px 8px",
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
    height: 32,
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
    marginLeft: 210,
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
    padding: '5px',
    display: "flex",
    alignContent: "center",
    flexWrap: "wrap",
    fontSize: "small",
    flex: "auto",
    background: theme.hv.palette.accent.acce8,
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
  bindingFontStyle:{
    fontStyle: "italic",
    textAlign: "right",
    paddingRight: 15,
    "& .HvOverflowTooltip-tooltipAnchor": {
      overflow: "visible !important"
    }
  },
  bindingInput: {
    display: "flex",
    flexDirection: "row",
    width: "180px",
    height: 32,
  }
}));

const FirstTableSelector = (props) => {
  const { t } = useTranslation();
  const appStyles = defaultAppStyles();
  const styling = useStyles();
  const dispatch = useDispatch();
  const { closingBindingPopup, parameters, updateValuetoJSON, openDataBindingPopup, bindingIconClickHandler, unitValue,
    setUnitValue, sourceNodeName, setSourceNodeName, bindingItemData,
    setBindingItemData,
    setOpenDataBindingPopup, boundDataCallBack, resolveBoundedPath, handleBindingRightClick, anchorEl,
    setAnchorEl, onEditBindingHandler, onDeleteBindingHandler, boundedPath, handleBindingNavigation, openNavigateConfirmationDialog, setNavigateOpenConfirmationDialog } = useArresterTable(props);
  return (
    <div className={styling.displayFirstTable}>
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
                  item?.isErrorMessages && item?.isErrorMessages.length > 0
                    ? true
                    : false
                }
              >
                {item?.[item.groupKey] && !item.value && (
                  <HvDropdown
                    className={styling.singleDropDownStyle}
                    singleSelectionToggle={false}
                    value={item?.[item.groupKey]?.value}
                    values={
                      item?.[item.groupKey]?.options?.map((option) => {
                        return {
                          label: item?.guiunit
                            ? option + " " + item?.guiunit?.value
                            : option,
                          selected: option === item?.[item.groupKey]?.value,
                          value: option,
                        };
                      })
                    }
                    readOnly={props.isProjectArchived || (item.groupKey === CONFIG_TYPE &&
                      SYMMETRICAL_ASYMMETRICAL_ARRESTER.includes(props?.taskID)) ? true : false}
                    onChange={(e) => {
                      const value = e?.value;
                      updateValuetoJSON(
                        item?.groupKey,
                        value,
                        item?.groupKey,
                        index
                      );
                      dispatch(setIsDirtyArresterTable(true));
                    }}
                  />
                )}
                {
                  (item.groupKey === UC || item.groupKey === CCOV) && item.value.isBinding ?

                    (
                      <HvTooltip
                        className={`${styling.bindingBtnStyle}`}
                        title={
                           <HvTypography dangerouslySetInnerHTML={{__html: sanitize(replaceNulltoItalic(resolveBoundedPath(item?.value?.value)))}}/>
                        }
                      >
                        <HvTypography
                          variant="link"
                          onContextMenu={(evt) => {
                            handleBindingRightClick(evt, item, index);
                          }}
                          onClick={() => {
                            handleBindingNavigation(item?.value?.value);
                          }}
                        >
                          {AMPERSAND}
                        </HvTypography>
                      </HvTooltip>
                    )
                    : (item.groupKey === UC || item.groupKey === CCOV) ?
                      (<HvButton
                        category="ghost"
                        icon
                        onClick={() => bindingIconClickHandler(item)}
                        disabled={AUX_DC_YP_ARRESTOR_GROUP_IDS.includes(props?.taskID) ? true : props?.nodes.length > 1 ? false : true}
                        focusVisibleClassName={appStyles.bindingButtonShadowStyles}
                        className={AUX_DC_YP_ARRESTOR_GROUP_IDS.includes(props?.taskID)  ? styling.opacityClass : props?.nodes.length > 1 ? null : styling.opacityClass}
                      >
                        <img src={ICONS.BIND} />
                      </HvButton>) : null
                }
                {
                  (item.groupKey === UC || item.groupKey === CCOV) && item.value.isBinding ?
                    (
                      <div
                        className={styling.input}
                      >
                        <HvTypography
                          variant="link"
                          className={`${styling.bindingTextStyles} ${resolveAlias(item.value.value, props.inputMetaData.aliases) === EMPTY_VAL ? styling.bindingFontStyle : ""}`}
                        >
                          <HvOverflowTooltip
                            data={resolveAlias(item.value.value, props.inputMetaData.aliases) === 'null' ? EMPTY_VAL : resolveAlias(item.value.value, props.inputMetaData.aliases)}
                          />
                        </HvTypography>
                      </div>
                    )
                    :
                    item?.value &&
                    (
                      <div
                        className={
                          item?.guiunit
                            ? styling.input
                            : styling.valueWithoutUnitStyle
                        }
                      >
                        <HvInput
                          type="text"
                          className={styling.inputStyle}
                           value={item?.value?.value}
                          defaultValue={item?.value?.value}
                          disableClear={true}
                          onChange={(e) => {
                            updateValuetoJSON(
                              item?.groupKey,
                              e.target.value,
                              "value",
                              index
                            );
                          }}
                          // endAdornment={<DropRightXS className={styling.displayOnHover} onClick={()=>handleEditTextClick(item,index)}/>}
                          onBlur={(e) => {
                            updateValuetoJSON(
                              item?.groupKey,
                              getParsedValues(e.target.value),
                              "value",
                              index
                            );
                            dispatch(setIsDirtyArresterTable(true));
                          }}
                          readOnly={props.isProjectArchived || item.groupKey === NAME}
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
            {!props.isProjectArchived && item?.isErrorMessages && item?.isErrorMessages.length > 0 && (
              <div
                className={styling.warningStyle}
                data-length={item?.isErrorMessages[0].length}
              >
                <HvWarningText isVisible={true}>
                  {item?.isErrorMessages[0]}
                </HvWarningText>
              </div>
            )}
          </>
        </>
      ))}
      {openDataBindingPopup && (
        <DataBindingView
          taskID={props?.taskID}
          parameterSelectionRule= {parameterFilterRuleType.ArresterDialogue}
          workspaceId={props.workspaceId}
          nodes={props.nodes}
          setOpenDataBindingDialog={setOpenDataBindingPopup}
          openDataBindingDialog={openDataBindingPopup}
          title={bindingItemData?.groupKey}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          unitValue={unitValue}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          boundDataCallBack={boundDataCallBack}
          inputMetaData={props.inputMetaData}
          setInputMetaData={props.setInputMetaData}
          taskLabel={props?.taskLabel}
        />
      )}
      <EditDataBindingPopup
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        id="popper"
        bindingItemData={bindingItemData}
        setOpenDataBindingDialog={setOpenDataBindingPopup}
        path={boundedPath}
        modelData={props.modelData}
        handleIsDirty={() => { }}
        inputMetaData={props.inputMetaData}
        onEdit={onEditBindingHandler}
        onDelete={onDeleteBindingHandler}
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
export default React.memo(FirstTableSelector);
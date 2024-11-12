import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { Favorite, Info } from "@hitachivantara/uikit-react-icons";
import {
  HvTypography,
  HvWarningText,
  HvTooltip,
  HvOverflowTooltip,
  theme
} from "@hitachivantara/uikit-react-core";

import {
  CONFIG_TYPE,
  NAME,
  SYMMETRICAL_ASYMMETRICAL_ARRESTER,
  DISABLED_ARRESTORS,
  EMPTY_VAL,
  BINDING_ICON_ARRESTER_GROUP_KEY,
  FLOAT,
  DROPDOWN
} from "@core/constants";
import { ICONS } from "@assets/icons/icons";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { replaceNulltoItalic, getParsedValues } from "@core/utilities/dataModelUtilities";
import DataBindingView from "@components/dataModel/dataBinding/DataBindingView";
import EditDataBindingPopup from "@components/dataModel/dataBinding/EditDataBindingPopup";
import { resolveAlias } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { setIsDirtyArresterTable } from "@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import useArresterTable from "../useArresterTable";
import PropTypes from "prop-types";
import { HvButtonWrapper, HvInputWrapper, HvDropdownWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import { css } from "@emotion/css";

const styles = {
  autoBindContainer: css({
    display: "flex",
    justifyContent: "end",
  }),
  autoBindButton: css({
    margin: "5px 8px 0px 10px",
    border: `1px solid ${theme.colors.secondary}`,
    width: "117px"
  }),
  IconStyle: css({
    margin: "0px 5px",
  }),
  displayFirstTable: css({
    display: "flex",
    flexDirection: "column",
    width: "100%",
    height: 440,
    marginBottom: 10,
  }),
  displayItems: css({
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
  }),
  displayName: css({
    "& .HvTypography-body": {
      marginLeft: 10,
    },
  }),
  rightBase: css({
    width: "55%",
    height: 34,
  }),
  rightBaseBorder: css({
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    border: `1px solid ${theme.colors.atmo3}`,
    borderRadius: 2,
    "&[data-error='true']": {
      border: `1px solid ${theme.colors.negative}`,
    },
  }),
  leftBase: css({
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 3,
    width: 200,
    height: 32,
  }),
  input: css({
    display: "flex",
    flexDirection: "row",
    width: "100%",
    height: 33,
  }),
  inputStyle: css({
    width: "100%",
    justifyContent: "flex-end",
    marginLeft: 0,
    padding: "2px 7px",
    color: theme.colors.secondary,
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
  }),
  displayOnHover: css({
    cursor: "pointer",
    visibility: "hidden",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  }),
  guiUnitStyle: css({
    padding: 2,
    height: 21,
    marginRight: 6,
  }),
  dropDownStyle: css({
    "& .HvBaseDropdown-header": {
      border: "none",
      height: "32px",
    },
  }),
  singleDropDownStyle: css({
    "& .HvBaseDropdown-header": {
      border: "none",
      height: "32px",
    },
  }),
  valueWithoutUnitStyle: css({
    display: "flex",
    flexDirection: "row",
    width: "100%",
    height: 32,
  }),
  warningStyle: css({
    marginLeft: 245,
    "& .HvWarningText-topBorder": {
      borderTop: 0,
      margin: 0,
    },
  }),
  opacityClass: css({
    opacity: "0.5",
  }),
  bindingBtnStyle: css({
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
    background: theme.colors.neutral_20,
  }),
  bindingTextStyles: css({
    width: "100%",
    background: theme.colors.neutral_20,
    height: "33px",
    textDecoration: "none",
    fontSize: "small",
    textAlign: "-webkit-right",
    paddingTop: "8px",
    paddingRight: "12px"
  }),
  bindingFontStyle: css({
    fontWeight: "bold",
    color: theme.colors.secondary_60,
    textAlign: "-webkit-right",
    paddingRight: 15
  }),
  bindingInput: css({
    display: "flex",
    flexDirection: "row",
    width: "180px",
    height: 32,
  }),
  disabledBinding: css({
    opacity: "0.4",
  }),
};

const FirstTableSelector = (props) => {
  const { t } = useTranslation();
  const appStyles = defaultAppStyles;
  const styling = styles;
  const dispatch = useDispatch();

  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const { getControlPermission } = useControlPermissionService();
  const hasAccessPermission = getControlPermission(AccessData.arresterTableAccess.accessId);
  
  const {  setSourceNodeId,
    sourceNodeId, displayEdit, parameters, updateValuetoJSON, openDataBindingPopup, bindingIconClickHandler, unitValue,
    setUnitValue, sourceNodeName, setSourceNodeName, bindingItemData,
    setBindingItemData, isViewerRole,
    setOpenDataBindingPopup, boundDataCallBack, resolveBoundedPath, handleBindingRightClick, anchorEl, label, taskId,
    setAnchorEl, onEditBindingHandler, onDeleteBindingHandler, handleBindingNavigation, tempInputMetaData, initArresterInputData, autoBindClickHandler, isArchivedOrPublished } = useArresterTable(props);
  const isElligibleForBinding = (groupKey) => {
    return BINDING_ICON_ARRESTER_GROUP_KEY.includes(groupKey);
  };

  const renderDisabledBinding = (item) => {
   return isElligibleForBinding(item?.groupKey) ? (
     <HvButtonWrapper {...AccessData.arresterTableAccess} accessType={AccessType.enablement} 
       andAccess={DISABLED_ARRESTORS.includes(props?.taskID)}
       variant="secondaryGhost"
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
     </HvButtonWrapper>
   ) : null;
  }
    return (
    <div className={styling.displayFirstTable}>
      <div className={styling.autoBindContainer}>
        <HvButtonWrapper {...AccessData.arresterTableAccess} accessType={AccessType.enablement} andAccess={isPublished}
          id="autobind-btn"
          variant="secondarySubtle"
          className={styling.autoBindButton}
          onClick={() => {
            autoBindClickHandler();
          }}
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
        </HvButtonWrapper>
      </div>
      {parameters && parameters?.map((item, index) => (
        <>
          <div className={styling.displayItems}>
            <div className={styling.leftBase}>
              <HvTypography id={`${item.displayName}-label`} className={styling.displayName}>
                {item.displayName}
              </HvTypography>
              <div style={{ visibility: "hidden" }}>
                <Favorite size="S" style={{ margin: 2 }} />
                <Info size="S" style={{ margin: 2 }} />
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
                  <HvInputWrapper {...AccessData.arresterTableAccess} accessType={AccessType.readOnly}
                    andAccess={(isPublished)|| item.groupKey === CONFIG_TYPE}
                    type="text"
                    className={styling.inputStyle}
                    value={initArresterInputData?.[item?.groupKey]?.value}
                    disableClear={true}
                    inputProps={{ autoComplete: "off" }}
                  ></HvInputWrapper>
                </div>
                ):
                item?.value?.ui_type === DROPDOWN && (
                  <HvDropdownWrapper {...AccessData.arresterTableAccess} accessType={AccessType.readOnly}
                    andAccess={isPublished}
                    id="arresterTypeId"
                    className={styling.singleDropDownStyle}
                    singleSelectionToggle={false}
                    value={initArresterInputData?.[item?.groupKey]?.value}
                    values={
                      item?.value?.options?.map((option) => {
                        return {
                          label: option,
                          selected: option === initArresterInputData?.[item?.groupKey]?.value,
                          value: option,
                        };
                      })
                    }
                    onChange={(e) => {
                      const value = e?.value;
                      updateValuetoJSON(
                        item?.groupKey,
                        value,
                        "value",
                        index
                      );
                      hasAccessPermission && dispatch(setIsDirtyArresterTable(true));
                    }}
                    hasTooltips={true}
                  />
                )}
                {
                  isElligibleForBinding(item?.groupKey) && initArresterInputData?.[item?.groupKey]?.isBinding ?

                    (
                      <HvTooltip
                        className={`${styling.bindingBtnStyle}`}
                        title={
                          <HvTypography dangerouslySetInnerHTML={{ __html: (replaceNulltoItalic(resolveBoundedPath(initArresterInputData?.[item?.groupKey]?.value))) }} />
                        }
                      >
                        <HvTypography
                          variant="link"
                          onContextMenu={(evt) => {
                            hasAccessPermission && handleBindingRightClick(evt, initArresterInputData, item);
                          }}
                          onClick={() => {
                            handleBindingNavigation(initArresterInputData?.[item?.groupKey]?.value);
                          }}
                        >
                          <img alt="binded-value" src={ICONS.AMPERSAND} />
                        </HvTypography>
                      </HvTooltip>
                    )
                    : renderDisabledBinding (item)
                }
                {
                  isElligibleForBinding(item?.groupKey) && initArresterInputData?.[item?.groupKey]?.isBinding ?
                    (
                      <div
                        className={styling.input}
                      >
                        <HvTypography
                          variant="link"
                          className={`${styling.bindingTextStyles} ${resolveAlias(initArresterInputData?.[item?.groupKey]?.value, tempInputMetaData?.aliases) === EMPTY_VAL || resolveAlias(initArresterInputData?.[item.groupKey]?.value, tempInputMetaData?.aliases) === null ? styling.bindingFontStyle : ""}`}
                        >
                          <HvOverflowTooltip
                            data={resolveAlias(initArresterInputData?.[item?.groupKey]?.value, tempInputMetaData?.aliases) === 'null' || resolveAlias(initArresterInputData?.[item?.groupKey]?.value, tempInputMetaData?.aliases) === null ? EMPTY_VAL : resolveAlias(initArresterInputData?.[item?.groupKey]?.value, tempInputMetaData?.aliases)}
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
                        <HvInputWrapper {...AccessData.arresterTableAccess} accessType={AccessType.readOnly}
                          andAccess={isPublished || item?.groupKey === NAME}
                          type="text"
                          className={styling.inputStyle}
                          value = {initArresterInputData?.[item?.groupKey]?.value}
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
                            hasAccessPermission && dispatch(setIsDirtyArresterTable(true));                         
                          }}
                        ></HvInputWrapper>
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
            {!isArchivedOrPublished && !isViewerRole && item?.errors && item?.errors.length > 0 && (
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
          setSourceNodeId={setSourceNodeId}
          sourceNodeId={sourceNodeId}
          openDataBindingDialog={openDataBindingPopup}
          setOpenDataBindingDialog={setOpenDataBindingPopup}
          unitValue={unitValue}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          title={bindingItemData?.groupKey}
          isAggregator={false}
          taskLabel={label}
          targetTaskId={taskId}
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
        onEdit={onEditBindingHandler}
        onDelete={onDeleteBindingHandler}
      />
    </div>
  );
}

FirstTableSelector.propTypes={
  taskID: PropTypes.number
}
export default React.memo(FirstTableSelector);
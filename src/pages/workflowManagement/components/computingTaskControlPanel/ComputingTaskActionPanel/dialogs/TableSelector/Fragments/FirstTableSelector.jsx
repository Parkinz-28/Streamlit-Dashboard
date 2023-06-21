import React from "react";
import { makeStyles } from "@mui/styles";
import {
  HvDropdown,
  HvInput,
  HvTypography,
  HvWarningText,
} from "@hitachivantara/uikit-react-core";
import { Favorite, Info } from "@hitachivantara/uikit-react-icons";
import useArresterTable from "../useArresterTable";
import { useDispatch } from "react-redux";
import { setIsDirtyArresterTable } from "pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";

import {
  ARRESTER_ASYMMETRICAL,
  ARRESTER_SYMMETRICAL,
  CONFIG_TYPE,
  VT_ASYMMETRICAL_ARRESTER,
  VT_SYMMETRICAL_ARRESTER,
} from "core/constants";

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
}));

export default function FirstTableSelector(props) {
  const styling = useStyles();
  const dispatch = useDispatch();
  const { parameters, updateValuetoJSON } = useArresterTable();
  return (
    <div className={styling.displayFirstTable}>
      {parameters && parameters?.map((item, index) => (
        <>
          <div className={styling.displayItems}>
            <div className={styling.leftBase}>
              <HvTypography className={styling.displayName}>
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
                    disabled = {!item[item.groupKey]?.isEnabled}
                    values={
                      item.groupKey === CONFIG_TYPE &&
                        VT_SYMMETRICAL_ARRESTER.includes(props?.taskID)
                        ? item?.[item.groupKey]?.options
                          .filter((i) => i !== ARRESTER_ASYMMETRICAL)
                          .map((option) => {
                            return {
                              label: option,
                              selected:
                                option === item?.[item.groupKey]?.value,
                              value: option,
                            };
                          })
                        : item.groupKey === CONFIG_TYPE &&
                          VT_ASYMMETRICAL_ARRESTER.includes(props?.taskID)
                          ? item?.[item.groupKey]?.options
                            .filter((i) => i !== ARRESTER_SYMMETRICAL)
                            .map((option) => {
                              return {
                                label: option,
                                selected: option === ARRESTER_ASYMMETRICAL,
                                value: option,
                              };
                            })
                          : item?.[item.groupKey]?.options?.map((option) => {
                            return {
                              label: item?.guiunit
                                ? option + " " + item?.guiunit?.value
                                : option,
                              selected: option === item?.[item.groupKey]?.value,
                              value: option,
                            };
                          })
                    }
                    readOnly={props.isProjectArchived}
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
                {item?.value && (
                  <div
                    className={
                      item?.guiunit
                        ? styling.input
                        : styling.valueWithoutUnitStyle
                    }
                  >
                    {/* <HvButton category="ghost" startIcon={<img src={ICONS.BIND} style={{ height: 32, width: 32}}/>}></HvButton> */}
                    <HvInput
                      type="text"
                      className={styling.inputStyle}
                      defaultValue={item?.value?.value}
                      disableClear={true}
                      // endAdornment={<DropRightXS className={styling.displayOnHover} onClick={()=>handleEditTextClick(item,index)}/>}
                      onBlur={(e) => {
                        updateValuetoJSON(
                          item?.groupKey,
                          e.target.value,
                          "value",
                          index
                        );
                        dispatch(setIsDirtyArresterTable(true));
                      }}
                      readOnly={props.isProjectArchived || !item?.value?.isEnabled}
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
    </div>
  );
}

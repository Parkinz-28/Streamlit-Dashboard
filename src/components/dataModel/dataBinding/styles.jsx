  import { css } from "@emotion/css";
  import { theme } from "@hitachivantara/uikit-react-core";

  const styles = {
    dialogStyle: css({
      "& .HvDialog-paper:not(.fullscreen)": {
        minWidth: 760,
      },
      "& .HvDialog-closeButton": {
        display: "none",
      },
    }),
    contentStyle: css({
      padding: "none",
      height: "320px",
    }),
    actionStyle: css({
      height: 75,
      "& .HvDialogActions-root": {
        borderTop: "none",
      },
    }),
    unitConversionStyle: css({
      display: "flex",
      marginBottom: 10,
    }),
    targetValueStyle: css({
      color: theme.colors.warning,
      display: "flex",
      gap: 5,
      "& .HvTypography-body": {
        color: theme.colors.brand,
      },
    }),
    newTargetValueBeforeBind: css({
      userSelect: "none",
      paddingRight: 5,
      paddingTop: 5,
      width: 277,
      background: theme.colors.atmo3,
      color: theme.colors.secondary_60,
      textAlign: "right",
      fontWeight: 600,
    }),
    newTargetValueAfterBind: css({
      userSelect: "none",
      padding: "5px 2px 0px 7px",
      width: 277,
      backgroundColor: theme.colors.neutral_20,
      color: theme.colors.secondary_60,
      textAlign: "right",
      fontWeight: "600",
      textOverflow: "ellipsis",
      overflow: "hidden",
      whiteSpace: "nowrap",
    }),
    warningMsgPosition: css({
      display: "flex",
      flexDirection: "column",
      marginTop: 30,
      gap: 5,
    }),
    // notExecutedNodeStatus
    transparentNodeStyle: css({
      borderLeft: `3px solid ${theme.colors.atmo2}`,
      paddingLeft: 5,
      display: "flex",
      height: "20px",
    }),
    rootTaskDropdown: css({
      padding: 5,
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
    }),
    rootParameterDropdown: css({
      padding: 5,
      "& .HvDropdownList-listContainer": {
        padding: 5,
      },
      "& .inputBorderContainer": {
        backgroundColor: "none",
        width: "0px",
      },
    }),
    actionBarStyles: css({
      display: "flex",
      justifyContent: "flex-end",
    }),
    label: css({
      padding: "2px 0px 6px 2px",
    }),
    labelTask: css({
      padding: "5px 0px 2px 2px",
      userSelect: "none",
    }),
    drodownBox: css({
      width: "277px",
      "& .HvBaseDropdown-headerReadOnly":{
       border: `1px solid ${theme.colors.atmo4}`,
      }
    }),
    valueBox: css({
      textAlign: "right",
      color: theme.colors.secondary_60,
      padding: "5px 2px 0px 8px",
      width: "260px",
      fontWeight: "600",
      textOverflow: "ellipsis",
      overflow: "hidden",
      whiteSpace: "nowrap",
    }),
    labelParameter: css({
      padding: "12px 0px 6px 2px",
    }),
    newLabelParameter: css({
      padding: "12px 0px 6px 2px",
      userSelect: "none",
    }),
    labelValue: css({
      padding: "10px 0px 6px 3px",
    }),
    newLabelValue: css({
      padding: "18px 0px 6px 10px",
      userSelect: "none",
    }),
    targetContenerGrid: css({
      borderRadius: "10px",
      padding: "10px",
      border: `1px solid ${theme.colors.primary}`,
      backgroundColor: theme.colors.neutral_20,
    }),
    backgroundColorGrid: css({
      borderRadius: "10px",
      padding: "10px",
      border: `1px solid ${theme.colors.atmo3}`,
      background: theme.colors.atmo3,
    }),
    inputBox: css({
      "& .HvBaseInput-input": {
        marginLeft: "7px",
        fontSize: "13px",
        fontWeight: "400",
      },
      "& .HvBaseInput-inputRoot": {
        width: "277px",
        userSelect: "none",
        background: theme.colors.atmo3,
      },
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
      },
    }),
    inputBoxAfterBind: css({
      "& .HvBaseInput-input": {
        marginLeft: "7px",
        fontSize: "13px",
        fontWeight: "400",
      },
      "& .HvBaseInput-inputRoot": {
        width: "277px",
        backgroundColor: theme.colors.neutral_20,
      },
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
      },
    }),
    root: css({
      display: "flex",
      alignItem: "center",
    }),
    allInputIcon: css({
      width: "22px",
      paddingBottom: "2px",
    }),
    paraInputIcon: css({
      width: "30px",
      paddingTop: "2px",
    }),
    taskInputLabel: css({
      padding: "1px 0px 5px 4px",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    }),
    versionLabel: css({
      fontSize: ".5rem",
      borderRadius: 3,
      margin: "0px 0px 0px 0px",
    }),
    parameaterInputLabel: css({
      maxWidth: "300px",
      padding: "5px 0px 5px 4px",
      overflow: "hidden",
      textOverflow: "ellipsis",
    }),
    disablingText: css({
      opacity: 0.4,
    }),
    targetContener: css({
      border: ` 2px solid ${theme.colors.atmo2}`,
      padding: "10px",
      borderRadius: "10px",
    }),
    // latestStatus
    greenNodeStyle: css({
      borderLeft: `3px solid ${theme.colors.positive}`,
      paddingLeft: 5,
      display: "flex",
      height: "20px",
    }),
    // NotAvailableStatus
    darkGreyStyle: css({
      borderLeft: `3px solid ${theme.colors.secondary}`,
      paddingLeft: 5,
      display: "flex",
      height: "20px",
    }),
    // excutedNodeStatus
    blueNodeStyle: css({
      borderLeft: `3px solid ${theme.colors.primary}`,
      paddingLeft: 5,
      display: "flex",
      height: "20px",
    }),
    loader: css({
      width: 760,
      height: 395,
    }),
    disable: css({
      opacity: "0.6",
    }),
    valueTooltip: css({
      "& .HvTooltip-tooltip": {
        color: theme.colors.base_dark,
        overflow: "hidden",
        display: "block",
      },
    }),
    tooltipValue: css({
      maxHeight: "250px",
      overflow: "auto",
    }),
    valueInput: css({
      display: "flex",
      width: 277,
      border: `1px solid ${theme.colors.atmo4}`,
      marginLeft: 8,
      height: 30,
      marginBottom: 5,
    }),
    valueUnit: css({
      width: 65,
      fontWeight: 600,
      padding: "5px 3px 0px 3px",
      color: theme.colors.secondary_60,
    }),
    valueInputAfterBind: css({
      display: "flex",
      width: 277,
      marginLeft: 8,
      height: 30,
      marginBottom: 5,
    }),
    sourceValue: css({
      display: "flex",
      width: 277,
    }),
    errorDisplay: css({
      width: 277,
      marginTop: 8
    }),
    stationDisplay: css({
      backgroundColor: theme.colors.atmo3,
      height: "14px",
      width: "14px",
      lineHeight: "12px",
      fontSize: "8px",
      textAlign:"center",
      border: `1px solid ${theme.colors.atmo3}`,
      borderRadius: 1,
      marginTop: "5px",
      marginLeft: "2px"
    }),
    highlightDisplay:css({
      border: "10px",
      lineHeight: "12px",
      width: "3px",
      height: "16px",
      marginTop: "-1px",
      backgroundColor: theme.colors.secondary_60
    }),
    bindedStationDisplay: css({
      height: 14,
      width: 14,
      marginLeft: "2px",
      textAlign: "center",
      marginTop: "-1px",
      fontSize: "10px",
      lineHeight: "14px",
      backgroundColor: theme.colors.atmo4,
      borderRadius: 1,
      "& .HvTypography-body": {
        fontSize: "10px",
        fontWeight: 400,
        lineHeight: "14px"
      }
    }),
    loaderDisplay: css({
      padding: "0 2px 0 2px"
    }),
    paramListContainer: css({
      display: "flex"
    }),
    paramLogo: css({
      minWidth: "32px"
    }),
    bindingBtnStyle: css({
      width: "32px",
      height: "32px",
      backgroundColor: theme.colors.neutral_20,
    }),
    dropDownBindingButton: css({
      borderLeft: `1px solid ${theme.colors.atmo4}`,
      height: "32px",
      minWidth: "32px",
      margin: "0px"
    }),
    opacityClass: css({
      opacity: "0.5",
    }),
};

export default styles;
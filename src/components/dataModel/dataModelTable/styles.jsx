import { css } from "@emotion/css";
import { theme } from "@hitachivantara/uikit-react-core";

const styles = {
  accordionSummaryStyle: css({
    display: "flex",
    height: "32px",
    alignItems: "center",
    borderBottom: `1px solid ${theme.colors.atmo4}`,
    "&[data-error='false']": {
      "&:hover": {
        cursor: "pointer",
        background: theme.colors.atmo3,
      },
    },
  }),
  disableOutput: css({
    width: 200,
    marginLeft: 0,
    paddingRight: 8.5,
    display: "flex",
    justifyContent: "flex-end",
    alignContent: "center",
    flexWrap: "wrap",
    height: 32,
    borderLeft: `1px solid ${theme.colors.atmo4}`,
  }),
  inputEditIconStyle: css({
    cursor: "pointer",
    opacity: 0,
    "&:hover": {
      opacity: 1,
    },
  }),
  calculatedoutputStyle: css({
    textAlign: "right",
    color: theme.colors.secondary_60,
  }),
  tableIconStyle: css({
    "&:hover": {
      backgroundColor: theme.colors.neutral_20,
    },
    backgroundColor: theme.colors.neutral_20,
    borderBottom: `1px solid ${theme.colors.atmo4}`,
  }),
  readOnlyMode: css({
    "&:hover": {
      backgroundColor: theme.colors.neutral_20,
    },
    backgroundColor: theme.colors.neutral_20,
    borderBottom: `1px solid ${theme.colors.atmo4}`,
    pointerEvents: "none",
  }),
  vectoroutputStyle: css({
    "& .HvBaseInput-inputRoot": {
      height: "32px",
      marginLeft: "1px",
      backgroundColor: theme.colors.neutral_20,
    },
  }),
  vectoroutputArchiveStyle: css({
    "& .HvBaseInput-inputRoot": {
      height: "32px",
      marginLeft: "1px",
      backgroundColor: theme.colors.atmo3,
    },
  }),
  vectoriconArchiveStyle: css({
    height: "31px",
    backgroundColor: theme.colors.atmo3,
  }),
  vectoriconStyle: css({
    height: "30px",
    padding:"2px 1px 3px 6px",
    backgroundColor: theme.colors.neutral_20,
  }),
  formulabtn: css({
    "&:hover": {
      backgroundColor: theme.colors.neutral_20,
    },
    padding: "0px 11px 0px 0px",
    height: "31px",
    minHeight: "30px",
    backgroundColor: theme.colors.neutral_20,
  }),
  formulaiconStyle: css({
    height: "30px",
    width: "70px",
    padding: "8px 0px 0px 22px",
    backgroundColor: theme.colors.neutral_20,
  }),
  formulaiconArchiveStyle: css({
    height: "30px",
    width: "70px",
    padding: "8px 0px 0px 22px",
    backgroundColor: theme.colors.atmo3,
  }),
  vectoriconStyleBgc: css({
    background: theme.colors.neutral_20,
  }),
  textboxUnit: css({
    height: 32,
    width: 100,
    borderLeft: `1px solid ${theme.colors.atmo4}`,
  }),
  textboxDropdownArrester: css({
    height: 32,
    width: 209,
    borderLeft: `1px solid ${theme.colors.atmo4}`,
    background: theme.colors.neutral_20,
    display: "flex",
    borderBottom: `1px solid ${theme.colors.atmo4}`,
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        background: 'none',
      },
    },
  }),
  configTypeDropdownMCPCreep: css({
    height: 32,
    width: 209,
    borderLeft: `1px solid ${theme.colors.atmo4}`,
    display: "flex",
  }),
  textboxUnitAgg: css({
    width: 60,
    border: 0,
  }),
  // TODO: Remove one of the classes and have a condition just for the background
  bindingBackground: css({
    paddingRight:"22px",
    display: "flex",
    alignItems: "center",
    width: "209px",
    justifyContent: "center",
    borderLeft: `1px solid ${theme.colors.atmo4}`,
  }),
  deletedSourceBackground: css({
    backgroundColor: theme.colors.negative_20,
    color: theme.colors.negative
  }),
  disabledBindingBackground:css({
    background: theme.colors.atmo3,
    "& $bindingBtnStyle":{
      background:"none"
    }
  }),
  outputStyle: css({
    textAlign: "right",
    cursor: 'default',
    "& .HvBaseInput-input" :{
      cursor: 'default',
    }
  }),
  accordionContainer: css({
    width: "100%",
    maxHeight: "32px",
    minHeight: "32px !important",
    margin: "0",
    backgroundColor: theme.colors.atmo2,
    flexDirection: "row-reverse",
    border: `1px solid ${theme.colors.atmo4}`,
    "&:hover": {
      "& $rightBase": {
        visibility: "visible",
      },
    },
    "& .MuiAccordionSummary-expandIconWrapper.Mui-expanded": {
      transform: "rotate(180deg)",
    },
    "& .MuiAccordionSummary-content": {
      marginLeft: theme.spacing(1),
      display: "flow-root",
      overflow: "hidden"
    },
  }),  
  dataAccordionTitle: css({
    width: "100%"
  }),
  dropdownArresterStyle: css({
    maxWidth: 150,
    position: "relative",
    top: "0.3rem",
    marginLeft: "auto",
    paddingRight: "34px",
    textAlign: "right",
  }),
  accordionContainerAggInt: css({
    backgroundColor: theme.colors.atmo1,
  }),
  bindingBtn: css({
    width: 209,
    display: "flex",
    borderLeft: `1px solid ${theme.colors.atmo4}`,
    "& .HvButton-ghostDisabled": {
      color: theme.colors.secondary,
      pointerEvents: "none"
    }
  }),
  taskSelectorBindingBtn: css({
    width: 299,
    display: "flex",
    borderLeft: `1px solid ${theme.colors.atmo4}`,
    "& .HvButton-ghostDisabled": {
      color: theme.colors.secondary,
      pointerEvents: "none"
    }
  }),
  bindingBtnBorder: css({
    display: "flex",
    border: `1px solid ${theme.colors.atmo4}`,
    height: "32px",
    marginLeft: 10
  }),
  checkBox: css({
    marginRight: 220,
    position: "relative",
    borderRight: `1px solid ${theme.colors.atmo4}`,
  }),
  checkBoxAggInt: css({
    borderRight: 0,
    marginRight: 205,
  }),
  checkBoxProperty: css({
    marginLeft: "5px",
    position: "relative",
  }),
  singleDropDown: css({
    width: 209,
    "& .HvBaseDropdown-header": {
      border: "none",
      height: "31px",
      borderLeft: `1px solid ${theme.colors.atmo4}`,
    },
  }),
  inputDropDown: css({
    width: 209,
    "& .HvBaseDropdown-header": {
      border: "none",
      borderLeft: `1px solid ${theme.colors.atmo4}`,
      height: "31px",
      width:"177px"
    },
  }),
  dropDownWithIcon: css({
    minWidth: "249px",
    "& .HvBaseDropdown-header": {
      border: "none",
      marginTop:"1px",
    }
  }),
  dropDownList: css({
    "& .HvDropdownList-listContainer": {
      "& .HvListContainer-root":{
        maxHeight: "200px",
        "& .taskNameLabel":{
          padding: "0 6px"
        }
      }
    },
  }),
  bodyTextStyles: css({
    color: `${theme.colors.brand} !important`,
    padding: "5px",
  }),
  headerStyles: css({
    display: "flex",
    alignItems: "center",
    paddingBottom: "10px",
  }),
  bodyStyles: css({
    border: `1px solid ${theme.colors.brand}`,
    display: "flex",
    marginBottom: "5px",
  }),
  opacityClass: css({
    opacity: "0.5",
  }),
  outputArea: css({
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    marginLeft: 5,
    position: "relative",
    top: 8,
    nowrap: 'true'
  }),
  outputAreaToolTip: css({
   width: 'fit-content'
  }),
  outputAreaLabelWrapper: css({
    flex: "auto",
    paddingLeft: 23,
    "& .HvTypography-body": { width: 170}
  }),
  dataAccordionTable: css({
    padding: "0",
    borderLeft: `1px solid ${theme.colors.atmo4}`,
    borderRight: `1px solid ${theme.colors.atmo4}`,
  }),
  dataAccordionTableAggInt: css({
    border: 0,
  }),
  bindingBtnStyle: css({
    textDecoration: "none",
    height: 30,
    display: "flex",
    alignContent: "center",
    flexWrap: "wrap",
    marginRight: "4px",
    fontSize: "large",
    color: theme.colors.primary,
    minWidth: "1px",
    "&:hover": {
      backgroundColor: "unset"
  }
  }),
  bindedBtnStyle: css({
    padding: "0px",
    "& .HvButton-root": {
      width: "1px"
    }
  }),
  taskSelectorBindedBtnStyle : css({
    width: "50px",
    padding: "0px",
    marginRight: "0px"
  }),
  singleOutTextbox: css({
    borderLeft: `1px solid ${theme.colors.atmo4}`,
    width: 200,
    marginLeft: 0,
    height: "32px",
    paddingRight: "1.5px",
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
    },
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        height: 30,
        marginTop: 1,
        border: "none", // override during upgrade need to remove after complete
      },
    },
    "&:hover ": {
      "& .HvInput-icon": {
        opacity: 1,
      },
    },
  }),
  outText: css({
    marginRight: 99,
  }),
  outputProperty: css({
    borderLeft: `1px solid ${theme.colors.atmo4}`,
    width: "200px",
    marginLeft: 0,
    height: "32px",
    paddingRight: "1.5px",
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
    },
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        height: 30,
        marginTop: 1,
        border: "none", // override during upgrade need to remove after complete
      },
    },
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
    "&:hover ": {
      "& .HvInput-icon": {
        opacity: 1,
      },
    },
  }),
  inputProperty: css({
    width: 150,
    marginLeft: 0,
    height: "32px",
    paddingRight: "2px",
    textAlign: "right",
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
      background: "none",
      "& .HvBaseInput-inputRoot": {
        height: 32,
        borderBottom: `1px solid ${theme.colors.atmo4}`,
      },
    },
  }),
  inputPropertyMinMax: css({
    marginLeft: 0,
    paddingRight: 1,
    paddingBottom: 3,
    height: 32,
    display: "flex",
    borderLeft: `1px solid ${theme.colors.atmo4}`,
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
      backgroundColor: "none",
    },
    "& .HvBaseInput-input": {
      textAlign: "right",
      marginLeft: 5,
      marginRight: 5,
      marginTop: -2,
      fontSize: "12px",
    },
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        marginTop: 2,
        height: 28,
        border:"none" //override added during theme upgrade, need to remove later
      },
    },
  }),
  inputMinBoxContainer: css({
    height: "32px",
    width: "120px",
    paddingLeft: "1px",
    borderRight: `1px solid ${theme.colors.atmo4}`,
    "&:last-child": {
      borderRight: "none"
    },
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
  }),
  inputMaxBoxContainer: css({
    paddingLeft: "1px",
    width: "79px",
    borderRight: `${theme.colors.atmo4}`,
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
  }),
  percentageIcon: css({
    padding: "3.5px",
    alignSelf: "center",
    width: '40px',
    marginLeft: '3px'
  }),
  checkBoxContainer: css({
    borderBottom: `1px solid ${theme.colors.atmo4}`,
    padding: "5px 16px 5px 16px",
    display: "flex",
  }),
  accordionRoot: css({
    borderLeft: 0,
  }),
  dialogTitlePara: css({
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    letterSpacing: "0.36px",
    margin: "10px 0 15px 0",
  }),
  parameterEmpty: css({
    fontSize: "10px",
    fontWeight: 700,
    lineHeight: "14px",
    color: "#CCCED0",
    letterSpacing: "0.36px",
    margin: "51px 0 20px 0",
  }),
  levelDropDown: css({
    paddingTop: "5px",
  }),
  accordionHeader: css({
    margin: "0 !important",
  }),
  tagsInput: css({
    display: "block",
    height: "30px",
  }),
  inputTagContainer: css({
    marginTop: "28px",
  }),
  panelRoot: css({
    padding: "0",
    maxHeight: "116px",
    minHeight: "50px",
    overflow: "auto",
    position: "relative",
    marginTop: "23px",
    zIndex: "9",
    width: "100%",
    border: `1px solid ${theme.colors.atmo4}`,
  }),
  selectionListRoot: css({
    width: "100%",
    "& .HvSelectionList-listbox": {
      paddingBottom: "0",
    },
  }),
  tagCheckBox: css({
    padding: "3px 0",
  }),
  buttonsWrapper: css({
    display: "flex",
    width: "98%",
    height: "inherit",
    justifyContent: "center",
    marginRight: "10px",
    alignItems: "center",
    flexFlow: "column",
  }),
  dropDown: css({
    height: "110px",
  }),
  emptyDropdown: css({
    width: 90,
    borderLeft: `1px solid ${theme.colors.atmo4}`,
    height: 32,
  }),
  emptyDropdownAggre: css({
    width: 100,
    borderLeft: "none",
    height: 32,
  }),
  emptyDropdownInt: css({
    width: 100,
    borderLeft: 0,
    height: 32,
  }),
  dropdownProperty: css({
    marginLeft: "0px",
    width: 90,
    "& .HvBaseDropdown-header": {
      border: "none",
      borderLeft: `1px solid ${theme.colors.atmo4}`,
    },
  }),
  dropdownArresterProperty: css({
    marginLeft: "0px",
    width: 90,
    "& .HvBaseDropdown-header": {
      border: "none",
      borderLeft: `1px solid ${theme.colors.atmo4}`,
      background: theme.colors.neutral_20,
    },
  }),
  dropdownPropertyAggre: css({
    marginLeft: "10px",
    width: 66,
    border: `1px solid ${theme.colors.atmo4}`,
  }),
  dropdownPropertyIntegrator: css({
    marginLeft: "0px",
    width: 100,
    "& .HvBaseDropdown-header": {
      border: "none"
    },
    "& .HvBaseDropdown-arrow": {
      display: "none"
    },
  }),
  modelInputStyle: css({
    width: 176,
    marginLeft: 0,
    paddingBottom: 3,
    height: 30,
    paddingRight: 2,
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
      backgroundColor: "none",
    },
    "& .HvBaseInput-input": {
      height: "5px",
      textAlign: "right",
      marginLeft: 5,
      marginRight: 5,
    },
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        height: 29,
        marginTop: 1,
        border: "none", // override during upgrade need to remove after complete
      },
    },
    "&:hover": {
      "& .HvInput-icon": {
        opacity: 1,
      },
    },
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
  }),
    disabledBack:css({
    "& .HvBaseInput-inputRootDisabled":{
      background: "none !important"
    }
  }),
  modelInputStyleInt: css({
    width: 228,
  }),
  dropdownListContainerInner: css({
    minWidth: 100,
    "& .HvDropdownList-dropdownListContainer": {
      maxHeight: "250px"
    }
  }),
  dropdownListContainerOuter:css({
    minWidth: 100,
  }),
  rightBase: css({
    display: "flex",
    justifyContent: "flex-end",
    paddingRight: "1px",
    height: "32px",
    alignItems: "center",
    borderBottom: `1px solid ${theme.colors.atmo4}`,
    "&[data-error='true']": {
      background: theme.colors.negative_20,
      "& .HvBaseDropdown-header": {
        backgroundColor: theme.colors.negative_20,
      },
    },
    "&[data-error='false']": {
      "&:hover": {
        cursor: "pointer",
        background: theme.colors.atmo3,
      },
    },
  }),
  rightBaseAggInt: css({
    border: 0,
    margin: "5px 0",
    paddingLeft: "10px",
    "&[data-error='true']": {
      "& .HvBaseDropdown-header": {
        backgroundColor: "none",
      },
    },
    "&[data-error='false']": {
      "&:hover": {
        cursor: "pointer",
        background: "none",
      },
    },
  }),
  rightBaseBindingAggInt: css({
    border: `1px solid ${theme.colors.atmo4}`,
    paddingLeft: 0,
    marginLeft: 10,
    width: 224,
    borderRadius: 2,
    "&[data-error='true']": {
      "& .HvBaseDropdown-header": {
        backgroundColor: "none",
      },
    },
    "&[data-error='false']": {
      "&:hover": {
        cursor: "pointer",
        background: "none",
      },
    },
  }),
  inputLinkStyle: css({
    textDecoration: "none",
    paddingRight: 35,
    fontSize: "small",
    textAlign: "right",
    width: 150,
    color: theme.colors.secondary
  }),
  inputInlineEdit: css({
    display: "flex",
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
    "& .HvButton-ghostDisabled": {
      borderLeft: `1px solid ${theme.colors.atmo4}`,
    },
  }),
  warningIcon: css({
    minWidth: 30,
    display: "revert",
    height: 32,
    borderLeft: `1px solid ${theme.colors.atmo4}`,
  }),
  warningIconAggr: css({
    minWidth: 30,
    display: "revert",
    height: 32,
    borderLeft: "none",
  }),
  parameterDisplayName: css({
    flex: "auto",
    paddingLeft: 23,
    width: "max-content"
  }),
  parameterDisplayNameAggre: css({
    flex: "auto",
    paddingLeft: "20px",
    width: 140,
    minWidth: 138,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    "& .HvTypography-body": {
      width: "150px",
    },
  }),
  parameterDisplaNameInt: css({
    flex: "auto",
    width: 150,
    overflow: "hidden",
    whiteSpace: "nowrap",
    paddingLeft: 20,
    textOverflow: "ellipsis",
  }),
  bindingStyle: css({
    textDecoration: "none",
    paddingRight: "8px",
    fontSize: theme.fontSizes.base,
    textAlign: "-webkit-right",
    width: 150
  }),
  dropdownBindingStyle:css({
    background: theme.colors.neutral_20,
    width: 299,
    height: 31,
    justifyContent: "flex-end",
    "& .HvBaseDropdown-header": {
      border: "none",
      marginTop:"1px",
      background: "transparent"
    }
  }),
  fontItalicStyle: css({
    fontWeight: "bold",
    color: theme.colors.secondary_60
  }),
  fontAggItalicStyle: css({
    fontStyle: "italic",
    textAlign: "center",
    paddingRight: 0,
    paddingLeft: 56
  })
  ,
  tooltipStyle: css({
    maxHeight: 220,
    overflow: "auto !important",
    maxWidth: 450
  }),
  bindingStyleInt: css({
    width: 230,
    padding: "8px 5px",
    height: 34,
    border: `1px solid ${theme.colors.atmo4}`,
    borderRadius: 2,
  }),
  tooltipStyling: css({
    maxHeight: 250,
    overflow: "auto",
    "& .HvTypography-root": {
      wordBreak: 'break-all'
    }
  }),
  displayArrow: css({
    "& .HvBaseDropdown-selection": {
      padding: "0px 20px 0px 10px"
    },
    "& .HvBaseDropdown-arrow": {
      visibility: "hidden"
    }
  }),
  parameterPadding: css({
    paddingLeft: (parentPaddingLeft) => parentPaddingLeft - 15,
  }),
  inputCursorIconStyle:css({
     cursor: 'default',
    "& .HvBaseInput-input" :{
      cursor: 'default',
    },
    "& .MuiInput-root" :{
      cursor: 'default',
    }
  }),
  wideInputBox:css({
    width: 209,
  }),
  defaultInputBoxWidth:css({
    width: 120,
  }),
  cursorInput: css({
   cursor: "default",
   "& .PrivateSwitchBase-input" :{
    cursor: 'default',
  }
  }),
  dropdownBindIcon: css({
    width: "55px"
  }),
  bindedCheckbox: css({
    backgroundColor: theme.colors.neutral_20,
    "& .HvBaseCheckBox-root svg": {
      backgroundColor: theme.colors.neutral_20,
      border: `2px solid ${theme.colors.primary}`,
    }
  }),
  truthyCheckbox: css({
    "& .HvBaseCheckBox-root svg": {
      color: theme.colors.primary
    }
  }),
  falsyCheckbox: css({
    "& .HvBaseCheckBox-root svg": {
      color: theme.colors.neutral_20
    }
  }),
  checkBoxBindingStyle: css({
    width: "32px",
    display: "flex",
    height: "32px",
    background: theme.colors.neutral_20,
    justifyContent: "center"
  }),
  bindedDropdown: css({
    "& .HvBaseDropdown-headerDisabled": {
      background: theme.colors.neutral_20,
    },
    "& .HvDropdown-selectionDisabled": {
      color: theme.colors.primary,
      fontWeight:600
    },
  }),
  accordionError: css({
    backgroundColor: theme.colors.negative_20,
  }),
  tooltipMaxHeight: css({
    maxHeight: "200px"
  }),

  outputSectionCheckbox: css({
    display: 'flex',
    justifyContent: 'end',
    marginRight: '30px'
  })
};


export default styles
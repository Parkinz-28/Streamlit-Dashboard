import { makeStyles } from "@mui/styles";

const useStyles = makeStyles((theme) => ({
  accordionSummaryStyle: {
    display: "flex",
    height: "32px",
    alignItems: "center",
    borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    "&[data-error='true']": {
      background: theme.hv.palette.semantic.sema9,
      "& .HvBaseDropdown-header": {
        backgroundColor: theme.hv.palette.semantic.sema9,
      },
    },
    "&[data-error='false']": {
      "&:hover": {
        cursor: "pointer",
        background: theme.hv.palette.atmosphere.atmo3,
      },
    },
  },
  disableOutput: {
    width: 200,
    marginLeft: 0,
    paddingRight: 8.5,
    display: "flex",
    justifyContent: "flex-end",
    alignContent: "center",
    flexWrap: "wrap",
    height: 32,
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
  },
  inputEditIconStyle: {
    cursor: "pointer",
    visibility: "hidden",
    "&:hover": {
      visibility: "visible",
    },
  },
  calculatedoutputStyle: {
    textAlign: "right",
    color: `${theme.hv.palette.atmosphere.atmo5}`,
  },
  tableIconStyle: {
    "&:hover": {
      backgroundColor: theme.hv.palette.semantic.sema7,
    },
    backgroundColor: theme.hv.palette.semantic.sema7,
    borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
  },
  readOnlyMode: {
    "&:hover": {
      backgroundColor: theme.hv.palette.semantic.sema7,
    },
    backgroundColor: theme.hv.palette.semantic.sema7,
    borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    pointerEvents: "none",
  },
  vectoroutputStyle: {
    "& .HvBaseInput-inputRoot": {
      height: "32px",
      marginLeft: "1px",
      backgroundColor: theme.hv.palette.semantic.sema7,
    },
  },
  vectoroutputArchiveStyle: {
    "& .HvBaseInput-inputRoot": {
      height: "32px",
      marginLeft: "1px",
      backgroundColor: theme.hv.palette.atmosphere.atmo3,
    },
  },
  vectoriconArchiveStyle: {
    height: "31px",
    width: "70px",
    paddingLeft: "15px",
    backgroundColor: theme.hv.palette.atmosphere.atmo3,
  },
  vectoriconStyle: {
    height: "30px",
    width: "70px",
    paddingLeft: "15px",
    backgroundColor: theme.hv.palette.semantic.sema7,
  },
  formulabtn: {
    "&:hover": {
      backgroundColor: theme.hv.palette.semantic.sema7,
    },
    padding: "0px 4px 0px 0px",
    height: "31px",
    width: "71px",
    minHeight: "30px",
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    backgroundColor: theme.hv.palette.semantic.sema7,
  },
  formulaiconStyle: {
    height: "30px",
    width: "70px",
    padding: "8px 0px 0px 22px",
    backgroundColor: theme.hv.palette.semantic.sema7,
  },
  formulaiconArchiveStyle: {
    height: "30px",
    width: "70px",
    padding: "8px 0px 0px 22px",
    backgroundColor: theme.hv.palette.atmosphere.atmo3,
  },
  vectoriconStyleBgc: {
    background: theme.hv.palette.semantic.sema7,
  },
  textboxUnit: {
    height: 32,
    width: 100,
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
  },
  textboxDropdownArrester: {
    height: 32,
    width: 221,
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    background: theme.hv.palette.semantic.sema7,
    display: "flex",
    borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        background: 'none',
      },
    },
  },
  configTypeDropdownMCPCreep: {
    height: 32,
    width: 221,
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    display: "flex",
  },
  textboxUnitAgg: {
    width: 60,
    border: 0,
  },
  bindingBackground: {
    display: "flex",
    alignItems: "center",
    width: 221,
    height: 31,
    justifyContent: "center",
    background: theme.hv.palette.semantic.sema7,
  },
  disabledBindingBackground:{
    background: theme.hv.palette.atmosphere.atmo3,
    "& $bindingBtnStyle":{
      background:"none"
    }
  },
  outputStyle: {
    textAlign: "right",
    cursor: 'default',
    "& .HvBaseInput-input" :{
      cursor: 'default',
    }
  },
  accordionContainer: {
    width: "100%",
    maxHeight: "32px",
    minHeight: "32px !important",
    margin: "0",
    backgroundColor: theme.hv.palette.atmosphere.atmo2,
    flexDirection: "row-reverse",
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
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
    },
  },
  dropdownArresterStyle: {
    maxWidth: 150,
    position: "relative",
    top: "0.5rem",
    marginLeft: "auto",
    paddingRight: "34px",
    textAlign: "right",
  },
  accordionContainerAggInt: {
    backgroundColor: `${theme.hv.palette.atmosphere.atmo6}`,
  },
  bindingBtn: {
    display: "flex",
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    "& .HvButton-ghostDisabled": {
      color: theme.hv.palette.accent.acce1,
      pointerEvents: "none"
    }
  },
  bindingBtnBorder: {
    display: "flex",
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    height: "32px",
    marginLeft: 10
  },
  checkBox: {
    marginRight: 220,
    position: "relative",
    borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
  },
  checkBoxAggInt: {
    borderRight: 0,
    marginRight: 205,
  },
  checkBoxProperty: {
    marginLeft: "5px",
    position: "relative",
  },
  singleDropDown: {
    width: 221,
    "& .HvBaseDropdown-header": {
      border: "none",
      height: "31px",
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
  },
  bodyTextStyles: {
    color: `${theme.hv.palette.accent.acce3} !important`,
    padding: "5px",
  },
  headerStyles: {
    display: "flex",
    alignItems: "center",
    paddingBottom: "10px",
  },
  bodyStyles: {
    border: `1px solid ${theme.hv.palette.accent.acce3}`,
    display: "flex",
    marginBottom: "5px",
  },
  opacityClass: {
    opacity: "0.5",
  },
  outputArea: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    marginLeft: 5,
    position: "relative",
    top: 8,
    nowrap: 'true'
  },
  outputAreaToolTip: {
   width: 'fit-content'
  },
  outputAreaLabelWrapper: {
    flex: "auto", 
    paddingLeft: 23, 
    "& .HvTypography-normalText": { width: 170}
  },
  dataAccordionTable: {
    padding: "0",
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
  },
  dataAccordionTableAggInt: {
    border: 0,
  },
  bindingBtnStyle: {
    textDecoration: "none",
    height: 30,
    display: "flex",
    alignContent: "center",
    flexWrap: "wrap",
    marginRight: "4px",
    fontSize: "large",
    color: theme.hv.palette.accent.acce2,
    minWidth: "1px",
    "&:hover": {
      backgroundColor: "unset"
  }
  },
  bindedBtnStyle: {
    padding: "0px",
    "& .HvButton-root": {
      width: "1px"
    }
  },
  singleOutTextbox: {
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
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
        height: 31,
        background: "none"
      },
    },
    "&:hover ": {
      "& $inputEditIconStyle": {
        visibility: "visible",
      },
    },
  },
  outText: {
    marginRight: 99,
  },
  outputProperty: {
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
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
      },
    },
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
    "&:hover ": {
      "& $inputEditIconStyle": {
        visibility: "visible",
      },
    },
  },
  inputProperty: {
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
        borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      },
    },
  },
  inputPropertyMinMax: {
    marginLeft: 0,
    paddingRight: 1,
    paddingBottom: 3,
    height: 32,
    display: "flex",
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
      backgroundColor: "none",
    },
    "& .HvBaseInput-input": {
      textAlign: "right",
      marginLeft: 5,
      marginRight: 5,
      marginTop: -2,
    },
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        marginTop: 2,
        height: 28,
      },
    },
  },
  inputMinBoxContainer: {
    height: "32px",
    width: "80px",
    paddingLeft: "1px",
    borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    "&:last-child": {
      borderRight: "none"
    },
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
  },
  inputMaxBoxContainer: {
    paddingLeft: "1px",
    width: "79px",
    borderRight: `${theme.hv.palette.atmosphere.atmo4}`,
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
  },
  percentageIcon: {
    padding: "3.5px",
    marginRight: "-12px",
    alignSelf: "center",
  },
  checkBoxContainer: {
    borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    padding: "5px 16px 5px 16px",
    display: "flex",
  },
  accordionRoot: {
    borderLeft: 0,
  },
  dialogTitlePara: {
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    letterSpacing: "0.36px",
    margin: "10px 0 15px 0",
  },
  parameterEmpty: {
    fontSize: "10px",
    fontWeight: 700,
    lineHeight: "14px",
    color: "#CCCED0",
    letterSpacing: "0.36px",
    margin: "51px 0 20px 0",
  },
  levelDropDown: {
    paddingTop: "5px",
  },
  accordionHeader: {
    margin: "0 !important",
  },
  tagsInput: {
    display: "block",
    height: "30px",
  },
  inputTagContainer: {
    marginTop: "28px",
  },
  panelRoot: {
    padding: "0",
    maxHeight: "116px",
    minHeight: "50px",
    overflow: "auto",
    position: "relative",
    marginTop: "23px",
    zIndex: "9",
    width: "100%",
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
  },
  selectionListRoot: {
    width: "100%",
    "& .HvSelectionList-listbox": {
      paddingBottom: "0",
    },
  },
  tagCheckBox: {
    padding: "3px 0",
  },
  buttonsWrapper: {
    display: "flex",
    width: "98%",
    height: "inherit",
    justifyContent: "center",
    marginRight: "10px",
    alignItems: "center",
    flexFlow: "column",
  },
  dropDown: {
    height: "110px",
  },
  emptyDropdown: {
    width: 90,
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    height: 32,
  },
  emptyDropdownAggre: {
    width: 100,
    borderLeft: "none",
    height: 32,
  },
  emptyDropdownInt: {
    width: 100,
    borderLeft: 0,
    height: 32,
  },
  dropdownProperty: {
    marginLeft: "0px",
    width: 90,
    "& .HvBaseDropdown-header": {
      border: "none",
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
  },
  dropdownArresterProperty: {
    marginLeft: "0px",
    width: 90,
    "& .HvBaseDropdown-header": {
      border: "none",
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      background: theme.hv.palette.semantic.sema7,
    },
  },
  dropdownPropertyAggre: {
    marginLeft: "10px",
    width: 66,
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
  },
  dropdownPropertyIntegrator: {
    marginLeft: "0px",
    width: 100,
    "& .HvBaseDropdown-header": {
      border: "none"
    },
    "& .HvBaseDropdown-arrow": {
      display: "none"
    },
  },
  modelInputStyle: {
    width: 150,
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
      },
    },
    "&:hover ": {
      "& $inputEditIconStyle": {
        visibility: "visible",
      },
    },
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
  },
    disabledBack:{
    "& .HvBaseInput-inputRootDisabled":{
      background: "none !important"
    }
  },
  modelInputStyleInt: {
    width: 228,
  },
  dropdownListContainerInner: {
    minWidth: 100,
    "& .HvDropdownList-listContainer": {
      padding: 5,
    },
  },
  rightBase: {
    display: "flex",
    justifyContent: "flex-end",
    paddingRight: "1px",
    height: "32px",
    alignItems: "center",
    borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    "&[data-error='true']": {
      background: theme.hv.palette.semantic.sema9,
      "& .HvBaseDropdown-header": {
        backgroundColor: theme.hv.palette.semantic.sema9,
      },
    },
    "&[data-error='false']": {
      "&:hover": {
        cursor: "pointer",
        background: theme.hv.palette.atmosphere.atmo3,
      },
    },
  },
  rightBaseAggInt: {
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
  },
  rightBaseBindingAggInt: {
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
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
  },
  inputLinkStyle: {
    textDecoration: "none",
    paddingRight: 35,
    fontSize: "small",
    textAlign: "right",
    width: 150,
    color: theme.hv.palette.accent.acce1
  },
  inputInlineEdit: {
    display: "flex",
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
    "& .HvButton-ghostDisabled": {
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
  },
  warningIcon: {
    minWidth: 30,
    display: "revert",
    height: 32,
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
  },
  warningIconAggr: {
    minWidth: 30,
    display: "revert",
    height: 32,
    borderLeft: "none",
  },
  parameterDisplayName: {
    flex: "auto",
    paddingLeft: 23,
  },
  parameterDisplayNameAggre: {
    flex: "auto",
    paddingLeft: "20px",
    width: 140,
    minWidth: 138,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    "& .HvTypography-normalText": {
      width: "150px",
    },
  },
  parameterDisplaNameInt: {
    flex: "auto",
    width: 150,
    overflow: "hidden",
    whiteSpace: "nowrap",
    paddingLeft: 20,
    textOverflow: "ellipsis",
  },
  bindingStyle: {
    textDecoration: "none",
    paddingRight: "15px",
    fontSize: "small",
    textAlign: "right",
    width: 150
  },
  fontItalicStyle: {
    fontWeight: "bold",
    color: theme.hv.palette.atmosphere.atmo5
  },
  fontAggItalicStyle: {
    fontStyle: "italic",
    textAlign: "center",
    paddingRight: 0,
    paddingLeft: 56
  }
  ,
  tooltipStyle: {
    maxHeight: 220,
    overflow: "auto !important",
    maxWidth: 450
  },
  bindingStyleInt: {
    width: 230,
    padding: "8px 5px",
    height: 34,
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    borderRadius: 2,
  },
  tooltipStyling: {
    maxHeight: 250,
    overflow: "auto",
    "& .HvTypography-root": {
      wordBreak: 'break-all'
    }
  },
  displayArrow: {
    "& .HvBaseDropdown-selection": {
      padding: "0px 20px 0px 10px"
    },
    "& .HvBaseDropdown-arrow": {
      visibility: "hidden"
    }
  },
  parameterPadding: {
    paddingLeft: (parentPaddingLeft) => parentPaddingLeft - 15,
  },
  inputCursorIconStyle:{
     cursor: 'default',
    "& .HvBaseInput-input" :{
      cursor: 'default',
    },
    "& .MuiInput-root" :{
      cursor: 'default',
    }
  },
  wideInputBox:{
    width: 220,
  },
  cursorInput: {
   cursor: "default",
   "& .PrivateSwitchBase-input" :{
    cursor: 'default',
  }
  },

}));


export default useStyles
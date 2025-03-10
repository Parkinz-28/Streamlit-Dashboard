import { css } from "@emotion/css";
import { theme } from "@hitachivantara/uikit-react-core";
const styles = {
  columnDirection: css({
    display: "flex",
    flexDirection: "column"
  }),
  NoBindingsErrorContainer:css({
    display: "flex",
    paddingLeft: "20px",
    height: "40px",
    alignItems: "center",
    padding: "10px",
    columnGap: "15px",
    backgroundColor: theme.colors.negative_20
  }),
  NoBindingsContainer:css({
    display: "flex",
    flexDirection: "column",
    height: "190px",
    justifyContent: "center",
    alignItems:"center"
  }),
  NoBindidng:css({
    fontSize: "50px",
    color: theme.colors.secondary_60,
    height: "60px",
    lineHeight: "13.62px"
    
  }),
  NoBindingMessage1:css({
    marginBottom: "10px",
    color: theme.colors.secondary_60,
    fontWeight: 700
  }),
  NoBindingMessage2:css({
    color: theme.colors.secondary_60,
  }),
  addSourceButton: css({
    marginTop: "5px",
    marginLeft: "-4px"
  }),
  bindingContainer: css({
    display: "flex",
    width: '93px',
    height: '32px',
    "&.HvDropdown-selection":{
      maxWidth: "280 px",
      marginLeft: "20px"}
    }),
  flexGrow3: css({
    flexGrow: 3
  }),
  rightMargin: css({
    marginRight: "8px",
    position: 'relative',
    top: '9px'
  }),
  bindingCount: css({
    display: "flex",
    width: '58px',
    height: '32px',
    marginTop: '2px',
    color: theme.colors.atmo1,
    border: `0px 2px solid  ${theme.colors.primary}`,
    backgroundColor: theme.colors.primary,
    borderRadius: '15px',
    alignItems: "center",
    justifyContent: "space-evenly"
  }),
  bindingNoCount: css({
    display: "flex",
    width: '58px',
    height: '32px',
    marginTop: '2px',
    border: `1px dotted ${theme.colors.secondary}`,
    backgroundColor: theme.colors.atmo1,
    borderRadius: '15px',
    alignItems: "center",
    justifyContent: "space-evenly"
  }),
  bindingWithOutCount: css({
    display: "flex",
    width: '55px',
    height: '28px',
    marginTop: '2px',
    backgroundColor : theme.colors.secondary_60,
    borderRadius: '15px',
    alignItems: "center",
    justifyContent: "space-evenly",
    color: theme.colors.atmo1,
  }),
   bindedStationDispaly: css({
    height: 16,
    width: 16,
    marginLeft: "4px",
    marginTop: "8px",
    backgroundColor: theme.colors.atmo4,
    borderRadius: 2,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: '8px'
  }),
  flexDisplay: css({
    display: "flex"
  }),
  precedenceStyle: css({
    marginRight: "10px"
  }),

  rootDropdown: css({
    padding: 5,
    boxShadow: "0 2px 12px rgb(65 65 65 / 30%)",
    "& .HvDropdownList-listContainer": {
      padding: 5,
    },
    "& .HvListItem-root": {
      paddingLeft: 4,
      marginBottom: 4
    },
    "& .inputBorderContainer": {
      backgroundColor: "none",
      width: "0px",
    },
  }),
  moreActionsButton: css({
    transform: "rotate(0deg)",
    "& .HvDropDownMenu-container": {
      visibility: "hidden",
    },
  }),
  labelText: css({
    margin: '0 0 14px',
    alignItems: 'center'
  }),
  inputDefaultStyles: css({
    width: '80%',
    paddingTop: '4px',
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
    "& .HvBaseInput-inputRoot": {
      height: "32px",
      border: `1px solid ${theme.colors.atmo4}`,
      "&:hover": {
        border: `1px solid ${theme.colors.base2}`,
      },
    },
    "& .HvBaseInput-input": {
      height: "18px",
    },
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
    },
    "& .HvBaseInput-invalid": {
      "& .HvBaseInput-inputRoot": {
        border: `1px solid ${theme.colors.negative}`,
        "&:hover": {
          border: `1px solid ${theme.colors.negative}`,
        },
      },
    },
  }),
  targetColumn: css({
    width: '50%',
    paddingTop: '4px'
  }),
  sourceColumn: css({
    width: '50%'
  }),
  paraInputIcon: css({
    width: "30px",
    height: "30px"
  }),
  inputDefaultStyle: css({
    width: '50%',
    border: `1px solid ${theme.colors.atmo4} !important`
  }),
  inputDefaultInputStyle: css({
    width: '50%',
    border: `1px solid ${theme.colors.atmo4}`
  }),
  targetInputDefaultStyle: css({
    display:"flex",
    alignItems:"baseline",
    paddingTop:"3px",
    paddingLeft: "5px",
    width: '50%',
    background: theme.colors.neutral_20,
    border: "1px",
    borderStyle: "solid",
    borderColor: theme.colors.primary,
    borderRadius: "7px",
  }),
  targetFirstInputDefaultStyle: css({
    display:"flex",
    alignItems:"baseline",
    paddingTop:"3px",
    paddingLeft: "5px",
    width: '50%',
    background: theme.colors.neutral_20,
    border: "1px",
    borderStyle: "solid",
    borderColor: theme.colors.primary,
    borderTopLeftRadius: "7px",
    borderTopRightRadius: "7px"
  }),
  targetMiddleInputDefaultStyle: css({
    display:"flex",
    alignItems:"baseline",
    paddingTop:"3px",
    paddingLeft: "5px",
    width: '50%',
    background: theme.colors.neutral_20,
    border: "1px",
    borderTop:"0px",
    borderStyle: "solid",
    borderColor: theme.colors.primary,
  }),
  targetLastInputDefaultStyle: css({
    display:"flex",
    alignItems:"baseline",
    paddingTop:"3px",
    paddingLeft: "5px",
    width: '50%',
    background: theme.colors.neutral_20,
    border: "1px",
    borderTop:"0px",
    borderStyle: "solid",
    borderColor: theme.colors.primary,
    borderBottomLeftRadius: "7px",
    borderBottomRightRadius: "7px"
  }),
  sourceInputDefaultStyle: css({
    display:"flex",
    alignItems:"baseline",
    paddingTop:"3px",
    paddingLeft: "5px",
    width: '50%',
    border: "1px",
    borderStyle: "solid",
    borderRadius: "7px",
    borderColor: theme.colors.atmo4,
  }),
  sourceFirstInputDefaultStyle: css({
    display:"flex",
    alignItems:"baseline",
    paddingTop:"3px",
    paddingLeft: "5px",
    width: '50%',
    border: "1px",
    borderStyle: "solid",
    borderTopLeftRadius: "7px",
    borderTopRightRadius: "7px",
    borderColor: theme.colors.atmo4,
  }),
  sourceMiddleInputDefaultStyle: css({
    display:"flex",
    alignItems:"baseline",
    paddingTop:"3px",
    paddingLeft: "5px",
    width: '50%',
    border: "1px",
    borderTop:"0px",
    borderStyle: "solid",
    borderColor: theme.colors.atmo4,
  }),
  sourceLastInputDefaultStyle: css({
    display:"flex",
    alignItems:"baseline",
    paddingTop:"3px",
    paddingLeft: "5px",
    width: '50%',
    border: "1px",
    borderTop:"0px",
    borderStyle: "solid",
    borderColor: theme.colors.atmo4,
    borderBottomLeftRadius: "7px",
    borderBottomRightRadius: "7px"
  }),
  paramName: css({
    position: 'relative',
    top: '5px',
    left: '10px',
    fontSize: '12px',
    fontWeight: 400,
    color: theme.colors.secondary
  }),
  targetPlaceholder: css({
    border: `1px solid ${theme.colors.secondary}`,
    marginTop: '14px',
    background: theme.colors.atmo2,
    borderRadius: '4px'
  }),
  arrowIcon: css({
    height: '22px',
    width: '22px'
  }),
  indicatorIcon: css({
    margin: '10px 10px 0 10px'
  }),

  textItem: css({
    flexGrow: 3,
    fontSize: '16px',
    fontWeight: 400,
    lineHeight: '24px',
    color: theme.colors.secondary
  }),
  infoText: css({
    padding: '3px 0 0 5px',
    fontSize: '10px',
    fontWeight: 400,
    color: theme.colors.secondary
  }),
  dropdownMenu: css({
    width: '80%',
    "& .HvBaseDropdown-header": {
      background: theme.colors.atmo2
    }
  }),

  warningAlert: css({
    width: '80%',
    borderTop: 'none !important'
  }),
  drodownBox: css({
    width: "82%",
    marginLeft: "16px",
    "&.HvDropdown-selection":{
      maxWidth: "300 px",
      marginLeft: "20px"
    }
    }),
  selectedValue: css({
    display: 'flex',
    width: '30%',
    border: `1px solid ${theme.colors.atmo4}`,
    borderRadius: '4px'
  }),
  wrapper: css({
    display: 'flex',
    width: '80%',
    border: `1px solid ${theme.colors.secondary}`,
    borderRadius:'2px 2px 0px 0px',
  }),
  targetValuesInput: css({
    width: '40%',
    marginLeft: '25px',
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
    "& .HvBaseInput-inputRoot": {
      height: "32px",
      border: `1px solid ${theme.colors.atmo4}`,
      "&:hover": {
        border: `1px solid ${theme.colors.base2}`,
      },
    },
    "& .HvBaseInput-input": {
      height: "18px",
    },
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
    },
    "& .HvBaseInput-invalid": {
      "& .HvBaseInput-inputRoot": {
        border: `1px solid ${theme.colors.negative}`,
        "&:hover": {
          border: `1px solid ${theme.colors.negative}`,
        },
      },
    },
  }),
  taskIcon: css({
    flexGrow: 4
  }),
  actionBtn: css({
    display: 'flex'
  }),
  notExecutedNode: css({
    borderLeft: `3px solid ${theme.colors.atmo2}`,
    display: "flex",
    height: "31px",
  }),
  excutedNode: css({
    borderLeft: `3px solid ${theme.colors.primary}`,
    marginLeft: 3,
    display: "flex",
    height: "20px",
    marginTop:'6px'
  }),
  outdatedStyle: css({
    borderLeft: `3px solid ${theme.colors.warning}`,
    paddingLeft: 5,
    display: "flex",
    height: "20px",
  }),
  latestStatus: css({
    borderLeft: `3px solid ${theme.colors.positive}`,
    paddingLeft: 5,
    display: "flex",
    height: "20px",
  }),
  NotAvailableStyle: css({
    borderLeft: `3px solid ${theme.colors.secondary}`,
    paddingLeft: 5,
    display: "flex",
    height: "20px",
  }),
  mappingText: css({
    position: 'relative',
    bottom: '10px',
    fontSize: '12px',
    fontWeight: 400,
    color: theme.colors.secondary
  }),
  accordionContainer: css({
    width: "100%",
    padding: '0',
  }),
  dataAccordionTable: css({
    padding: "0",
    maxHeight: "300px",
    overflowY: "auto"
  }),
  accordionRoot: css({
    borderLeft: 0,
    boxShadow:"none !important",
    "&.MuiAccordion-root:before": {
      backgroundColor: "transparent",
      boxShadow:"none"
    },
  }),
  accordionHeader: css({
    margin: "0 !important",
  }),
  root:css({
    "& .HvListItem-root":{
      width: 194
    }
  }),
  closeBtn: css({
    width: "30px",
    paddingRight:'3px',
    "& .HvIconBase-s":{
      width: 13,
      height: 13
    }
  }),
  parameterText: css({
    fontSize: '16px',
    fontWeight: 400,
    lineHeight: '24px',
    color: theme.colors.secondary
  }),
  lshapeContainer:css({
    borderLeft: `3px solid ${theme.colors.atmo4}`,
    display: "flex",
    height: "20px",
    margin: "6px 4px"
  }),
  incompatibleDefaultStyle: css({
    background: theme.colors.atmo3,
    borderColor: theme.colors.secondary_60,
  }),
  incompatibleText: css({
    fontSize: '14px',
    fontWeight: 600,
    lineHeight: '21px',
    color: theme.colors.secondary,
    margin: '10px 0'
  }),
  infoIcon:css({
    margin: '0'
  }),
  popperStyle: css({
    boxShadow: "0 2px 12px rgb(65 65 65 / 12%)",
    borderRadius: 4,
    width: "300px",
    backgroundColor: theme.colors.atmo1,
    zIndex: 9999,
  }),
  missingType: css({
    padding: '16px 16px 5px 16px',
    color: theme.colors.negative,
    fontSize: '12px',
    lineHeight: '21px',
    fontWeight:400,
    letterSpacing: '0.36px'
  }),
  missingDescription: css({
    color: theme.colors.secondary,
    padding: '0 18px 5px 18px',
    fontWeight:400,
    fontSize:'10px',
    lineHeight: '14px',
    letterSpacing: "0.36px",
    "&:last-child" : {
      padding: '0 18px 16px 18px',
    }
  }),
  singleDropdown: css({
    marginLeft: 0
  }),
  baseContainer: css({
    "& .HvPanel-root": {
      padding: '10px !important'
    }
  }),
  serialNo: css({
    position:'relative',
    top:'9px',
    marginRight:'3px'
  }),
  dropdownColumn: css({
    "& .HvBaseDropdown-header": {
      border: `1px solid ${theme.colors.atmo3}`
    }
  }),
  columndrodownBox: css({
    width: "calc(80% - 4px)",
    margin: "-1px 0 0 16px",
    "&.HvDropdown-selection":{
      maxWidth: "300 px",
      marginLeft: "20px"
    },
    "& .HvBaseDropdown-header":{
      borderRadius:'0px 0px 2px 2px',
    }
  }),
  sourceDropdown: css({
    margin:'0 0 5px 0'
  }),
  sourceWrapper: css({
    padding: '7px 0 0 5px',
    height:'30px'
  }),
  sourcesDropdown: css({
    width: "calc(80% - 4px)",
    border: `1px solid ${theme.colors.atmo4}`,
    borderRadius:'0px 0px 2px 2px',
    margin: '-1px 0 0 16px'
  }),
  subMapPlaceholder: css({
    display: "flex",
    justifyContent:"right",
    marginRight: '0px',
  }),
  subMapDropdown: css({
    width: '280px',
    border: `1px solid ${theme.colors.secondary}`,
    background: theme.colors.atmo2,
    borderRadius: '4px',
    "& .HvBaseDropdown-header": {
      border: `1px solid ${theme.colors.atmo3}`
    }
  }),
};

export default styles;

import { makeStyles } from "@mui/styles";
const useStyles = makeStyles((theme) => ({
  columnDirection: {
    display: "flex",
    flexDirection: "column"
  },
  NoBindingsErrorContainer:{
    display: "flex",
    paddingLeft: "20px",
    height: "40px",
    alignItems: "center",
    padding: "10px",
    columnGap: "15px",
    backgroundColor: theme.hv.palette.semantic.sema9
  },
  NoBindingsContainer:{
    display: "flex",
    flexDirection: "column",
    height: "190px",
    justifyContent: "center",
    alignItems:"center"
  },
  NoBindidng:{
    fontSize: "50px",
    color: theme.hv.palette.atmosphere.atmo8,
    height: "60px",
    lineHeight: "13.62px"
    
  },
  NoBindingMessage1:{
    marginBottom: "10px",
    color: theme.hv.palette.atmosphere.atmo8,
    fontWeight: 700
  },
  NoBindingMessage2:{
    color: theme.hv.palette.atmosphere.atmo8,
  },
  addSourceButton: {
    marginTop: "5px",
    marginLeft: "-4px"
  },
  bindingContainer: {
    display: "flex",
    width: '93px',
    height: '32px',
    "&.HvDropdown-selection":{
      maxWidth: "280 px",
      marginLeft: "20px"}
    },
  flexGrow3: {
    flexGrow: 3
  },
  rightMargin: {
    marginRight: "10px",
    position: 'relative',
    top: '9px'
  },
  bindingCount: {
    display: "flex",
    width: '58px',
    height: '32px',
    marginTop: '2px',
    color: theme.hv.palette.atmosphere.atmo1,
    border: `0px 2px solid  ${theme.hv.palette.accent.acce2}`,
    backgroundColor: theme.hv.palette.accent.acce2,
    borderRadius: '15px',
    alignItems: "center",
    justifyContent: "space-evenly"
  },
  bindingNoCount: {
    display: "flex",
    width: '58px',
    height: '32px',
    marginTop: '2px',
    border: `1px dotted ${theme.hv.palette.accent.acce1}`,
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    borderRadius: '15px',
    alignItems: "center",
    justifyContent: "space-evenly"
  },
  bindingWithOutCount:{
    display: "flex",
    width: '55px',
    height: '28px',
    marginTop: '2px',
    backgroundColor : theme.hv.palette.atmosphere.atmo8,
    borderRadius: '15px',
    alignItems: "center",
    justifyContent: "space-evenly",
    color: theme.hv.palette.atmosphere.atmo1,
  },
   bindedStationDispaly: {
    height: 16,
    width: 16,
    marginLeft: "4px",
    marginTop: "8px",
    backgroundColor: `${theme.hv.palette.atmosphere.atmo4}`,
    borderRadius: 2,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: '8px'
  },
  flexDisplay: {
    display: "flex"
  },
  precedenceStyle: {
    marginRight: "10px"
  },

  rootDropdown: {
    padding: 5,
    boxShadow: "0 2px 12px rgb(65 65 65 / 30%)",
    position: "absolute",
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
  },
  moreActionsButton: {
    transform: "rotate(0deg)",
    "& .HvDropDownMenu-container": {
      visibility: "hidden",
    },
  },
  labelText: {
    margin: '20px 0 14px 0',
    alignItems: 'center'
  },
  inputDefaultStyles: {
    width: '80%',
    paddingTop: '4px',
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
    "& .HvBaseInput-inputRoot": {
      height: "32px",
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      "&:hover": {
        border: `1px solid ${theme.hv.palette.base.base2}`,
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
        border: `1px solid ${theme.hv.palette.semantic.sema4}`,
        "&:hover": {
          border: `1px solid ${theme.hv.palette.semantic.sema4}`,
        },
      },
    },
  },
  targetColumn: {
    width: '50%',
    paddingTop: '4px'
  },
  sourceColumn: {
    width: '50%'
  },
  paraInputIcon: {
    width: "30px",
    height: "30px"
  },
  inputDefaultStyle: {
    width: '50%',
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`
  },
  inputDefaultInputStyle: {
    width: '50%',
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`
  },
  targetInputDefaultStyle: {
    paddingTop:"3px",
    paddingLeft: "5px",
    width: '50%',
    background: theme.hv.palette.semantic.sema7,
    border: "1px",
    borderStyle: "solid",
    borderColor: theme.hv.palette.accent.acce2,
    borderRadius: "7px",
  },
  targetFirstInputDefaultStyle: {
    paddingTop:"3px",
    paddingLeft: "5px",
    width: '50%',
    background: theme.hv.palette.semantic.sema7,
    border: "1px",
    borderStyle: "solid",
    borderColor: theme.hv.palette.accent.acce2,
    borderTopLeftRadius: "7px",
    borderTopRightRadius: "7px"
  },
  targetMiddleInputDefaultStyle: {
    paddingTop:"3px",
    paddingLeft: "5px",
    width: '50%',
    background: theme.hv.palette.semantic.sema7,
    border: "1px",
    borderTop:"0px",
    borderStyle: "solid",
    borderColor: theme.hv.palette.accent.acce2,
  },
  targetLastInputDefaultStyle: {
    paddingTop:"3px",
    paddingLeft: "5px",
    width: '50%',
    background: theme.hv.palette.semantic.sema7,
    border: "1px",
    borderTop:"0px",
    borderStyle: "solid",
    borderColor: theme.hv.palette.accent.acce2,
    borderBottomLeftRadius: "7px",
    borderBottomRightRadius: "7px"
  },
  sourceInputDefaultStyle: {
    paddingTop:"3px",
    paddingLeft: "5px",
    width: '50%',
    border: "1px",
    borderStyle: "solid",
    borderRadius: "7px",
    borderColor: theme.hv.palette.atmosphere.atmo4,
  },
  sourceFirstInputDefaultStyle: {
    paddingTop:"3px",
    paddingLeft: "5px",
    width: '50%',
    border: "1px",
    borderStyle: "solid",
    borderTopLeftRadius: "7px",
    borderTopRightRadius: "7px",
    borderColor: theme.hv.palette.atmosphere.atmo4,
  },
  sourceMiddleInputDefaultStyle: {
    paddingTop:"3px",
    paddingLeft: "5px",
    width: '50%',
    border: "1px",
    borderTop:"0px",
    borderStyle: "solid",
    borderColor: theme.hv.palette.atmosphere.atmo4,
  },
  sourceLastInputDefaultStyle: {
    paddingTop:"3px",
    paddingLeft: "5px",
    width: '50%',
    border: "1px",
    borderTop:"0px",
    borderStyle: "solid",
    borderColor: theme.hv.palette.atmosphere.atmo4,
    borderBottomLeftRadius: "7px",
    borderBottomRightRadius: "7px"
  },
  paramName: {
    position: 'relative',
    top: '8px',
    left: '10px',
    fontSize: '12px',
    fontWeight: 400,
    color: theme.hv.palette.accent.acce1
  },
  targetPlaceholder: {
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    marginTop: '14px',
    background: theme.hv.palette.atmosphere.atmo2,
    borderRadius: '4px'
  },
  arrowIcon: {
    height: '22px',
    width: '22px'
  },
  indicatorIcon: {
    margin: '10px 10px 0 10px'
  },

  textItem: {
    flexGrow: 3,
    fontSize: '16px',
    fontWeight: 400,
    lineHeight: '24px',
    color: theme.hv.palette.accent.acce1
  },
  infoText: {
    padding: '3px 0 0 5px',
    fontSize: '10px',
    fontWeight: 400,
    color: theme.hv.palette.accent.acce1
  },
  dropdownMenu: {
    width: '80%',
    "& .HvBaseDropdown-header": {
      background: theme.hv.palette.atmosphere.atmo2
    }
  },

  warningAlert: {
    width: '80%',
    borderTop: 'none !important'
  },
  drodownBox: {
    width: "82%",
    marginLeft: "16px",
    "&.HvDropdown-selection":{
      maxWidth: "300 px",
      marginLeft: "20px"
    }
    },
  selectedValue: {
    display: 'flex',
    width: '30%',
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    borderRadius: '4px'
  },
  wrapper: {
    display: 'flex',
    width: '80%',
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`
  },
  targetValuesInput: {
    width: '40%',
    marginLeft: '25px',
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
    "& .HvBaseInput-inputRoot": {
      height: "32px",
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      "&:hover": {
        border: `1px solid ${theme.hv.palette.base.base2}`,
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
        border: `1px solid ${theme.hv.palette.semantic.sema4}`,
        "&:hover": {
          border: `1px solid ${theme.hv.palette.semantic.sema4}`,
        },
      },
    },
  },
  taskIcon: {
    flexGrow: 4
  },
  actionBtn: {
    display: 'flex'
  },
  notExecutedNode: {
    borderLeft: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
    display: "flex",
    height: "31px",
  },
  excutedNode: {
    borderLeft: `3px solid ${theme.hv.palette.accent.acce2}`,
    marginLeft: 3,
    display: "flex",
    height: "20px",
    marginTop:'6px'
  },
  outdatedStyle: {
    borderLeft: `3px solid ${theme.hv.palette.semantic.sema3}`,
    paddingLeft: 5,
    display: "flex",
    height: "20px",
  },
  latestStatus: {
    borderLeft: `3px solid ${theme.hv.palette.semantic.sema1}`,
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
  mappingText: {
    position: 'relative',
    bottom: '10px',
    left: '10px',
    fontSize: '12px',
    fontWeight: 400,
    color: theme.hv.palette.accent.acce1
  },
  accordionContainer: {
    width: "100%",
    padding: '0',
  },
  dataAccordionTable: {
    padding: "0"
  },
  accordionRoot: {
    borderLeft: 0,
    "&.MuiAccordion-root:before": {
      backgroundColor: "transparent"
    }
  },
  accordionHeader: {
    margin: "0 !important",
  },
  root:{
    "& .HvListItem-root":{
      width: 194
    }
  },
  closeBtn: {
    width: "15px",
    paddingRight:'3px',
    "& .HvIconBase-s":{
      width: 13,
      height: 13
    }
  },
  parameterText: {
    fontSize: '16px',
    fontWeight: 400,
    lineHeight: '24px',
    color: theme.hv.palette.accent.acce1
  },
  lshapeContainer:{
    borderLeft: `3px solid ${theme.hv.palette.atmosphere.atmo4}`,
    display: "flex",
    height: "20px",
    margin: "6px 4px"
  },
  incompatibleDefaultStyle: {
    background: theme.hv.palette.accent.acce7,
    borderColor: theme.hv.palette.atmosphere.atmo8,
  },
  incompatibleText: {
    fontSize: '14px',
    fontWeight: 600,
    lineHeight: '21px',
    color: theme.hv.palette.accent.acce1,
    margin: '10px 0'
  },
  infoIcon:{
    margin: '0'
  },
  popperStyle: {
    boxShadow: "0 2px 12px rgb(65 65 65 / 12%)",
    borderRadius: 4,
    width: "300px",
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    zIndex: 9999,
  },
  missingType: {
    padding: '16px 16px 5px 16px',
    color: theme.hv.palette.semantic.sema4,
    fontSize: '12px',
    lineHeight: '21px',
    fontWeight:400,
    letterSpacing: '0.36px'
  },
  missingDescription: {
    color: theme.hv.palette.accent.acce1,
    padding: '0 18px 5px 18px',
    fontWeight:400,
    fontSize:'10px',
    lineHeight: '14px',
    letterSpacing: "0.36px",
    "&:last-child" : {
      padding: '0 18px 16px 18px',
    }
  },
  singleDropdown: {
    marginLeft: 0
  },
  baseContainer: {
    "& .HvPanel-root": {
      padding: '10px !important'
    }
  },
  serialNo: {
    position:'relative',
    top:'9px',
    marginRight:'3px'
  },
  dropdownColumn: {
    "& .HvBaseDropdown-header": {
      border: `1px solid ${theme.hv.palette.atmosphere.atmo3}`
    }
  },
  columndrodownBox: {
    width: "79%",
    margin: "0px 0 0 16px",
    "&.HvDropdown-selection":{
      maxWidth: "300 px",
      marginLeft: "20px"
    }
  },
  sourceDropdown: {
    margin:'0 0 5px 0'
  },
  sourceWrapper: {
    padding: '7px 0 0 5px',
    height:'30px'
  },
  sourcesDropdown: {
    width: '79%',
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    margin: '0 0 0 16px'
  }
}));

export default useStyles;

import { makeStyles } from "@mui/styles";
const useStyles = makeStyles((theme) => ({
  loaderDisplay: {
    padding: "0 2px 0 2px"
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
  flexDisplay: {
    display: "flex"
  },
  sourcesContainer: {
    width: '54%'
  },
  targetContainer: {
    width: '46%'
  },
  dialog_style: {
    "& .HvDialog-paper": {
      width: "100%",
      maxHeight: "90%",
      maxWidth: '1000px'
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto",
      marginTop: -4,
      marginRight: -4,
    }
  },
  titleStyle: {
    borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    padding: 16,
  },
  name_Style: {
    marginTop: "20px",
    marginBottom: "20px",
    "& .HvBaseInput-root": {
      border: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    },
    "& .HvBaseInput-inputBorderContainer": {
      display: "none"
    },
  },
  hasErrorStyle: {
    justifyContent: "flex-start",
    marginTop: "-20px",
    "& .HvEmptyState-messageContainer": {
      color: theme.hv.palette.accent.acce3,
    }, "& .HvEmptyState-root ": {
      justifyContent: "flex-start",
      marginTop: "-20px"
    }
  },
  action_Style: {
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    padding: 16,
  }
}));

export default useStyles;

import { makeStyles } from "@mui/styles";
const useStyles = makeStyles((theme) => ({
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
      maxHeight: "100%",
      minWidth: "70%",
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto",
    },
    "& .HvTypography-normalText": {
      fontSize: 14,
      lineHeight: "21px",
    },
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

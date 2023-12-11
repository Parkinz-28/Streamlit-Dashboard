import { makeStyles } from "@mui/styles";

const useStyles = makeStyles((theme) => ({
  accordionHeaderStyle: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  accordionActionsStyle: {
    display: "flex",
  },
  accordionHeader: {
    margin: "0 !important",
  },
  accordionRoot: {
    borderLeft: 0,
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
  dataAccordionTable: {
    padding: "0",
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
  },
}));

export default useStyles

import { css } from "@emotion/css";
import { theme } from "@hitachivantara/uikit-react-core";

const styles = {
  accordionHeaderStyle: css({
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  }),
  accordionActionsStyle: css({
    display: "flex",
  }),
  accordionHeader: css({
    margin: "0 !important",
  }),
  accordionRoot: css({
    borderLeft: 0,
  }),
  accordionContainer: css({
    overflow: "hidden",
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
  dataAccordionTable: css({
    padding: "0",
    borderLeft: `1px solid ${theme.colors.atmo4}`,
    borderRight: `1px solid ${theme.colors.atmo4}`,
  }),
  loading: css({
    height: "100%"
  }),
  searchtext: css({
    alignItems:"flex-start",
    paddingTop:"10px"
  }),
  tooltipMaxHeight: css({
    maxHeight: "200px",
    "& .HvOverflowTooltip-tooltipData" :{
       overflowY: "auto !important"
    }
  }),
};

export default styles

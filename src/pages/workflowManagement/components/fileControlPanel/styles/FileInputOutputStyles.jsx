import { css } from "@emotion/css";
import { theme } from "@hitachivantara/uikit-react-core";

const styles = {
  inputOutputContainer: css({
    position: "relative",
    float: "left",
    width: "100%",
    display: "flex",
    flexDirection: "row",
    height: "calc(100% - 52px)",
  }),
  input: css({
    width: "100%",
    borderRight: `1px solid ${theme.colors.atmo4}`,
  }),
  output: css({
    width: "100%",
  }),
  inputOutputBanner: css({
    display: "flex",
    alignItems: "center",
    borderBottom: `2px solid  ${theme.colors.atmo3}`,
    padding: "6px 5px",
  }),
  bannerLeftAlign: css({
    display: "flex",
    alignItems: "center"
  }),
  bannerRightAlign: css({
    display: "flex",
    alignItems: "center",
    marginLeft: "auto",
  }),
  searchBox: css({
    width: "180px",

    "& .HvBaseInput-input": {
      padding: 0
    }
  }),
  editSourceBtn: css({
    marginLeft: "5px",
    fontSize: "12px"
  }),
  editSourceBtnIcon: css({
    marginRight: "10px"
  }),
  folderOutputContent: css({
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100%",
  }),
  outputFileSection: css({
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "column"
  }),
  outputFolderText: css({
    marginTop: "15px",
    fontSize: "12px",
    color: theme.colors.secondary_60
  }),
  downloadTextColor: css({
    marginTop: "15px",
    width: "350px",
    display: "flex",
    justifyContent: "center",
    color: theme.colors.primary,
  }),
  downloadButton: css({
    color: theme.colors.primary,
    border: `1px solid ${theme.colors.primary}`,
    padding: "7px 0px",
    zIndex: 100,
    marginTop: "5px",
    width: "115px"
  }),
  inputContainer: css({
    display: "flex",
    flexDirection: "column",
    height: "calc(100% - 46px)",
    overflowY: "auto",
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
    "&[data-error='true']": {
      backgroundColor: theme.colors.negative_20
    },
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
    },
    "&[data-error='true']": {
      backgroundColor: theme.colors.negative_20
    },
  }),
  dataAccordionTable: css({
    padding: "0",
    borderLeft: `1px solid ${theme.colors.atmo4}`,
    borderRight: `1px solid ${theme.colors.atmo4}`,
  }),
  listItem: css({
    padding: "0 0 0 84px",
    minWidth: "400px",
    borderRight: `1px solid ${theme.colors.atmo3}`,
    borderBottom: `1px solid ${theme.colors.atmo3}`,

    "& .HvCheckBox-container:hover": {
      backgroundColor: "transparent"
    },
    "& .HvBaseCheckbox-root:hover": {
      backgroundColor: "transparent"
    },
    "&.HvListItem-root:not(:last-child)": {
      marginBottom: 0
    }
  }),
  inputItemCheckbox: css({
    position: "relative",
    float: "left",
    width: "calc(100% - 32px)",
    borderRight: `1px solid ${theme.colors.atmo3}`
  }),
  inputItemLabel: css({
    height: "95%",
    display: "flex",
    alignItems: "center",
    paddingRight: "7px",
    backgroundColor: theme.colors.neutral_20
  }),
  labelPadding: css({
    paddingRight: 0
  }),
  inputItemNavIcon: css({
    fontSize: "17px",
    minWidth: "unset",
    width: "32px"
  }),
  inputDocIcon: css({
    padding: "8px 10px"
  }),
  inputFileText: css({
    fontSize: "12px"
  }),
  inputRowLabel: css({
    position: "relative",
    float: "left"
  }),
  inputRowLabelDeleted: css({
    position: "relative",
    float: "left",
    fontStyle: "italic"
  }),
  outputBtnSection: css({
    marginRight: "5px",
    display: "flex",
    alignItems: "center"
  }),
  fileCount: css({
    color: theme.colors.secondary,
    fontSize: "10px",
    fontWeight: "700",
    marginRight: "5px"
  }),
  downloadAssetsBtn: css({
    color: theme.colors.primary,
    fontSize: "12px",
    fontWeight: "600"
  }),
  downloadBtnIcon: css({
    marginRight: "10px"
  }),
  outputContainer: css({
    overflowY: "auto",
    height: "100%"
  }),
  outputFileRow: css({
    display: "flex",
    alignItems: "center",
    borderBottom: `1px solid ${theme.colors.atmo3}`,
    borderRight: `1px solid ${theme.colors.atmo3}`,

    "&:not(:last-child)": css({
      marginBottom: "0"
    })
  }),
  outputFileRowName: css({
    fontSize: "12px"
  }),
  loader: css({
    height: "100%"
  }),
  toolTip: css({
    display: "flex",
    justifyContent: "center",
    marginLeft: "auto",
    width: "32px",
    height: "32px"
  }),
  ttMessage: css({
    width: "300px"
  }),
  ttHeaderStyles: css({
    display: "flex",
    alignItems: "center",
    paddingBottom: "5px",
    color: theme.colors.negative,
  }),
  ttBodyTextStyles: css({
    display: "flex",
    marginBottom: "5px",
  }),
  outputToggle: css({
    display: "flex",
    alignItems: "center"
  }),
  switchStyle: css({
    paddingRight: "8px;",
  }),
  accordionPadding: css({
    paddingRight: "1px"
  }),
  noFileSelectedErrorMessage: css({
    paddingLeft: "15px",
    display: "flex",
    alignItems: "center",
    backgroundColor: theme.colors.negative_20,
    borderRight: `1px solid ${theme.colors.atmo3}`,
    // For Sticky nature
    position: "sticky",
    top: "-0.5px",
    zIndex: 100
  })
};

export default styles;

import { css } from "@emotion/css";
import { theme } from "@hitachivantara/uikit-react-core";

const styles = {
  inputOutputContainer: css({
    position: "relative",
    float: "left",
    width: "100%",
    display: "flex",
    flexDirection: "row",
    height: "calc(100% - 50px)",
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
    padding: "0 5px",
  }),
  bannerLeftAlign: css({
    display: "flex",
    alignItems: "center"
  }),
  bannerRightAlign: css({
    display: "flex",
    alignItems: "center",
    marginLeft: "auto",
    padding: "6px 0"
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
  outputContent: css({
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "calc(100% - 42px)",
  }),
  outputFileSection: css({
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "column",

  }),
  outputFolderText: css({
    marginTop: "20px",
    fontSize: "12px"
  }),
  downloadTextColor: css({
    marginTop: "20px",
    fontSize: "10px",
    fontWeight: "700",
    color: theme.colors.primary,
  }),
  downloadButton: css({
    color: theme.colors.primary,
    border: `1px solid ${theme.colors.primary}`,
    padding: "7px 0px",
    zIndex: 100,
    marginTop: "10px",
    width: "115px"
  }),
  inputContainer: css({
    height: "calc(100% - 42px)",
    overflowY: "auto",
  }),
  accordionStyle: css({
    "& .HvAccordion-container": {
      padding: 0
    },
    "& .HvAccordion-label": {
      backgroundColor: theme.colors.atmo2,
      border: `1px solid ${theme.colors.atmo3}`
    },
  }),
  listItem: css({
    paddingLeft: "60px",
    minWidth: "400px",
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
  listItemGeneral: css({
    paddingLeft: "15px"
  }),
  itemGeneralRow: css({
    display: "flex",
    alignItems: "center",
    height: "95%"
  }),
  generalFileSection: css({
    marginLeft: "auto",
    marginRight: "30px",
    display: "flex",
    height: "100%",
    alignItems: "center",
    padding: "0 20px",
    borderLeft: `1px solid ${theme.colors.atmo3}`,
    borderRight: `1px solid ${theme.colors.atmo3}`,
  }),
  inputItemCheckbox: css({
    width: "94%"
  }),
  inputItemLabel: css({
    height: "95%",
    display: "flex",
    alignItems: "center",
    padding: "0 7px",
    backgroundColor: theme.colors.neutral_20
  }),
  inputItemNavIcon: css({
    fontSize: "17px"
  }),
  inputDocIcon: css({
    padding: "0 15px"
  }),
  inputFileText: css({
    fontWeight: "bold"
  }),
  inputRowLabel: css({
    fontSize: "12px",
    fontWeight: 600
  })
};

export default styles;

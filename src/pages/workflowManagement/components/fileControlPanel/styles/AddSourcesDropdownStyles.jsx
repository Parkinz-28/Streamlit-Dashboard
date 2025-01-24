import { css } from "@emotion/css";
import { theme } from "@hitachivantara/uikit-react-core";

const styles = {
  dialogTitle: css({
    display: "flex",
    justifyContent: "left",
    fontSize: "16px",
    padding: "20px",
    borderBottom: `1px solid ${theme.colors.atmo3}`
  }),
  dialogTitleImage: css({
    width: "14px",
    marginRight: "15px"
  }),
  contentScrollStyle: css({
    height: "250px",
    maxHeight: "calc(65vh - 122px)",
    overflow: "hidden",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",

    "& .HvButton-ghost.HvButton-ghostDisabled": {
      border: `1px solid ${theme.colors.atmo4}`,
      pointerEvents: "none"
    }
  }),
  checkBoxListContainer: css({
    "&.MuiContainer-root.HvContainer-root": css({
      padding: "10px 11px"
    }),
  }),
  checkBoxStyle: css({
    width: "100%",
    paddingTop: "4px"
  }),
  nodeStationTag: css({
    position: "relative",
    float: "left",
    marginRight: "5px",
    fontFamily: "sans-serif"
  }),
  stationTextStyles: css({
    padding: "3px",
    fontSize: "10px",
    borderRadius: "2px",
    backgroundColor: "#E8E8E8"
  }),
  checkboxLabelStyle: css({
    fontSize: "12px"
  }),
  actionStyleContainer: css({
    width: "100%"
  }),
  actionStyle: css({
    borderTop: `1px solid ${theme.colors.atmo3}`
  }),
  dropdownContainer: css({
    width: "400px",
    maxHeight: "65vh",

    "&.HvPanel-root": {
      padding: 0
    }
  }),
  inputExtensionOpenShadow: css({
    boxShadow: "none"
  }),
  loaderDisplay: css({
    padding: "0 2px 0 2px"
  })
};

export default styles;

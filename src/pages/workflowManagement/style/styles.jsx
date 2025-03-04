import { css } from "@emotion/css";
import { theme } from "@hitachivantara/uikit-react-core";

const styles = {
  mainWrapper: css({
      height: "calc(100vh - 50px)",
      overflow:'hidden'
  }),
  loaderContainerPostion: css({
      position: "fixed",
      top: "50%",
      left: "50%",
  }),
  fabStyle: css({
      float: "right",
      marginRight: "10px",
      marginTop: "15px",
      marginBottom: "5px",
      background: theme.colors.atmo1,
      boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
  }),
  drawerIcon:css({
    float: "right",
      marginRight: "10px",
      marginTop: "15px",
      marginBottom: "5px",
      background: theme.colors.atmo1,
      boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
  }),
  drawerOnClicked:css({
    backgroundColor: theme.colors.neutral_20,
    "&:hover":{
        background:theme.colors.neutral_20,
    }
  }),
  fabIntegtorStyle: css({
      float: "right",
      marginRight: "50px",
      marginTop: "15px",
      marginBottom: "5px",
      background: theme.colors.atmo1,
      boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
  }),

  flowTxtBtnStyle: css({
      float: "right",
      marginRight: "10px",
      marginTop: "28px",
      marginBottom: "5px",
      width: "36px",
      height: "36px",
      background: theme.colors.atmo1,
      boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
  }),
  gridStyle: css({
      height: "100%",
  }),
  wrapperStyle: css({
      width: "100%",
      display: "flex",
      flexDirection: "row",
      flexGrow: 1,
      userSelect: "none",
      msUserSelect: "none",
  }),
  flowStyle: css({
      flexGrow: 1,
      height: "97%",
      width: "100%",
  }),
  controlPosition: css({
      bottom: 300,
      top: "auto !important",
  }),
  visible: css({
      height: "100%",
      display: "flex",
      flexDirection: "column",
      "&:focus-visible": {
          outline: "none",
      },
  }),
  aggregatorOpened: css({
      right: 500,
      position: "absolute",
      height: "calc(100% - 55px)",
  }),
  variantTestStyle: css({
    "& .HvTypography-body": {
      lineHeight: "21px !important"
    },
    "& .HvActionContainer-closeAction":{
      display: "none"
    }
  }),
  cursorWait: css({
    "& .react-flow__pane.selection":{
        cursor: "progress"
    },
    "&  .react-flow__node": {
        cursor: "progress"
    }
  }),  
};

  export default styles;
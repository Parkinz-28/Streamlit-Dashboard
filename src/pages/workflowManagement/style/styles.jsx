import { makeStyles } from "@mui/styles";

const useStyles = makeStyles((theme) => ({
  mainWrapper: {
      height: "calc(100vh - 50px)",
      overflow:'hidden'
  },
  loaderContainerPostion: {
      position: "fixed",
      top: "50%",
      left: "50%",
  },
  fabStyle: {
      float: "right",
      marginRight: "10px",
      marginTop: "15px",
      marginBottom: "5px",
      background: theme.hv.palette.atmosphere.atmo1,
      boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
  },

  fabIntegtorStyle: {
      float: "right",
      marginRight: "50px",
      marginTop: "15px",
      marginBottom: "5px",
      background: theme.hv.palette.atmosphere.atmo1,
      boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
  },

  flowTxtBtnStyle: {
      float: "right",
      marginRight: "10px",
      marginTop: "28px",
      marginBottom: "5px",
      width: "36px",
      height: "36px",
      background: theme.hv.palette.atmosphere.atmo1,
      boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
  },
  gridStyle: {
      height: "100%",
  },
  wrapperStyle: {
      height: "calc(100vh - 100px)",
      width: "100%",
      display: "flex",
      flexDirection: "row",
      flexGrow: 1,
      userSelect: "none",
      msUserSelect: "none",
  },
  bannerVisible:{
    height: "calc(100vh - 152px)",
  },
  flowStyle: {
      flexGrow: 1,
      height: "100%",
      width: "100%",
  },
  controlPosition: {
      bottom: 300,
      top: "auto !important",
  },
  visible: {
      "&:focus-visible": {
          outline: "none",
      },
  },
  aggregatorOpened: {
      right: 500,
      position: "absolute",
      height: "calc(100% - 55px)",
  },
  variantTestStyle: {
    "& .HvTypography-normalText": {
      lineHeight: "21px !important"
    },
    "& .HvActionContainer-closeAction":{
      display: "none"
    }
  },
}));

  export default useStyles;
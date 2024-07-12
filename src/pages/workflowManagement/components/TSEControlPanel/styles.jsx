import { makeStyles } from "@mui/styles";
const useStyles = makeStyles((theme) => ({
    panelRoot: {
      position: "fixed",
      bottom: 0,
      height: "calc(100% / 2.5)",
      padding: 0,
      margin: "8px 0px 0px 0px",
      borderTopLeftRadius: 4,
      borderTopRightRadius: 4,
      width: "100%",
    },
    expanded: {
      height: "calc(100vh - 111px)",
      "@media (max-width: 900px)":{
        height: "calc(100vh - 159px)",
      },
    },
    expandedWithBanner:{
      height: "calc(100vh - 163px)",
      "@media (max-width: 900px)":{
        height: "calc(100vh - 211px)",
      },
    },
    panelHeader: {
      display: "flex",
      borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
      padding: 5,
      maxWidth: "100%",
    },
   
    nodeImage: {
      paddingRight: 5,
    },
    title: {
      display: "flex",
      alignItems: "center",
    },
    nodeTileStyle: {
      fontSize: 14,
      fontWeight: "bold",
    },
    popperStyle: {
      boxShadow: "0 2px 12px rgb(65 65 65 / 12%)",
      padding: 15,
      borderRadius: 4,
      width: 255,
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
    },
    taskGroupTitle: {
      paddingBottom: 10,
    },
    versionGroup: {
      paddingTop: "10px",
    },
    inputOutputContainer: {
      width: "100%",
      margin: 0,
      overflow: "auto",
      height: "calc(100% - 50px)",
      display: "flex",
    },
    inputOutputItem: {
      width: "100%",
      "&:first-child": {
        borderRight: `2px solid  ${theme.hv.palette.atmosphere.atmo3}`,
      },
    },
    inputOutputHeader: {
      display: "flex",
      alignItems: "center",
      borderBottom: `2px solid  ${theme.hv.palette.atmosphere.atmo3}`,
      height: 34,
      padding: "0 5px",
    },
 
    inputOutputContent: {
      overflow: "auto",
      height: "calc(100% - 34px)",
    },
    loader: {
      height: "100%",
    },
    calculateAlign: {
      marginLeft: "auto",
      display: "flex",
    },
    editBtnStyle:{
      border: `1px solid ${theme.hv.palette.base.base2}`,
      padding: "0 10px"
  
    },
    executionStatusBorder: {
      backgroundColor: `${theme.hv.palette.accent.acce2}`,
      height: 3,
    },
    validationErrorImg: {
      backgroundColor: theme.hv.palette.semantic.sema9,
    },
    splitter: {
      borderLeft: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
      margin: "0 10px 0 20px",
      padding: 0,
      minWidth: 2,
    },
  }));

  export default useStyles; 
 
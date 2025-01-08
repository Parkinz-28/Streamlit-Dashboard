import { css } from "@emotion/css";
import { theme } from "@hitachivantara/uikit-react-core";

const styles = {
    panelRoot: css({
      position: "fixed",
      bottom: 0,
      height: "calc(100% / 2.5)",
      padding: 0,
      margin: "8px 0px 0px 0px",
      borderTopLeftRadius: 4,
      borderTopRightRadius: 4,
      width: "100%",
    }),
    expanded: css({
      height: "calc(100vh - 130px)",
      "@media (max-width: 959px)":{
        height: "calc(100vh - 179px)",
      },
    }),
    expandedWithBanner:css({
      height: "calc(100vh - 163px)",
      "@media (max-width: 900px)":{
        height: "calc(100vh - 211px)",
      },
    }),
    panelHeader: css({
      display: "flex",
      borderBottom: `2px solid ${theme.colors.atmo3}`,
      padding: "5px !important",
      maxWidth: "100%",
    }),
   
    nodeImage: css({
      paddingRight: 5,
    }),
    title: css({
      display: "flex",
      alignItems: "center",
    }),
    nodeTileStyle: css({
      fontSize: 14,
      fontWeight: "bold",
    }),
    popperStyle: css({
      boxShadow: "0 2px 12px rgb(65 65 65 / 12%)",
      padding: 15,
      borderRadius: 4,
      width: 255,
      backgroundColor: theme.colors.atmo1,
    }),
    taskGroupTitle: css({
      paddingBottom: 10,
    }),
    versionGroup: css({
      paddingTop: "10px",
    }),
    inputOutputContainer: css({
      width: "100%",
      margin: 0,
      overflow: "auto",
      height: "calc(100% - 50px)",
      display: "flex",
    }),
    inputOutputItem: css({
      width: "100%",
      "&:first-child": {
        borderRight: `2px solid  ${theme.colors.atmo3}`,
      },
    }),
    inputOutputText: css ({
      display:"flex",
      alignItems:"center"
    }),
    inputOutputHeader: css({
      display: "flex",
      alignItems: "center",
      borderBottom: `2px solid  ${theme.colors.atmo3}`,
      height: 46,
      padding: "0 5px",
      justifyContent:"space-between"
    }),
 
    inputOutputContent: css({
      overflow: "auto",
      height: "calc(100% - 34px)",
    }),
    loader: css({
      height: "100%",
    }),
    calculateAlign: css({
      marginLeft: "auto",
      display: "flex",
      gap : "16px",
      marginRight:"16px"
    }),
    editBtnStyle:css({
      border: `1px solid ${theme.colors.base2}`,
      padding: "0 10px",
    }),
    executionStatusBorder: css({
      backgroundColor: theme.colors.primary,
      height: 3,
    }),
    validationErrorImg: css({
      backgroundColor: theme.colors.negative_20,
      "&:hover":{
        backgroundColor: theme.colors.negative_20,
      },
    }),
    splitter: css({
      borderLeft: `2px solid ${theme.colors.atmo3}`,
      margin: "0 10px 0 20px",
      padding: 0,
      minWidth: 2,
    }),
 
  leftPanelHeader:css({
    display : "flex" , 
    alignItems : "center" , 
    gap: "8px" ,
  })
  };

  export default styles; 
 
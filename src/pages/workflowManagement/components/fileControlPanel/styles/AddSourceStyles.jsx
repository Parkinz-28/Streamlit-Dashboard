import { css } from "@emotion/css";
 
const styles = {
  addSourceButtonContainer: css({
    position: "relative",
    float: "left",
    width: "100%",
    height: "calc(100% - 45px)",
    display: "flex",
    alignItems: "end",
    justifyContent: "center"
  }),
  addSourceButtonContent: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
    marginBottom: "25px"
  }),
  noParmeterImage: css({
    padding: "34px 39px",
    marginBottom: "20px"  
  }),
  addSourcesButtonContent: css({
    display: "flex",
    justifyContent: "center"
  }),
  addSourcesButton: css({
    padding: "7px 16px",
    width: "115px"
  }),
  warningMsgStyle: css({
    paddingTop: 20
  }),
  disabledButton: css({
    backgroundColor: "unset !important"
  })
};
 
export default styles;

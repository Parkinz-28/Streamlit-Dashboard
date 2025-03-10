import { css } from "@emotion/css";
 
const styles = {
  addSourceButtonContainer: css({
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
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
    marginBottom: "10px"  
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

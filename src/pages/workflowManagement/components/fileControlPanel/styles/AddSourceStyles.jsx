import { css } from "@emotion/css";
 
const styles = {
  addSourceButtonContainer: css({
    display: "flex",
    width: "98%",
    justifyContent: "center",
    marginRight: "10px",
    alignItems: "center",
    flexFlow: "column",
    height: "82%"
  }),
  addSourceButtonContent: css({
    width: "115px"
  }),
  noParmeterImage: css({
    padding: "20px 39px",
    marginBottom: "5px"  
  }),
  addSourcesButton: css({
    padding: "7px 16px",
    zIndex: 100
  }),
  addSourcesButtonText: css({
    position: "absolute"
  }),
  disable: css({
    opacity: "0.6",
    border: "none"
  }),
  warningMsgStyle: css({
    paddingTop: 20
  })
};
 
export default styles;
import { css } from "@emotion/css";
 
const styles = {
  addSourceButtonContainer: css({
    position: "relative",
    float: "left",
    width: "100%",
    height: "80%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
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
  })
};
 
export default styles;
import { makeStyles } from "@mui/styles";
 
const useAddSourceStyles = makeStyles((theme) => ({
  addSourceButtonContainer: {
    position: "relative",
    float: "left",
    width: "100%",
    height: "80%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  addSourceButtonContent: {
    width: "115px"
  },
  noParmeterImage: {
    padding: "20px 39px",
    marginBottom: "5px"  
  },
  addSourcesButton: {
    color: theme.hv.palette.accent.acce2,
    border: `1px solid ${theme.hv.palette.accent.acce2}`,
    padding: "7px 16px",
    zIndex: 100
  },
  addSourcesButtonText: {
    position: "absolute"
  },
  disable: {
    opacity: "0.6",
    border: "none"
  }
}));
 
export default useAddSourceStyles;
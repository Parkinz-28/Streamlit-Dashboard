import { makeStyles } from "@mui/styles";
import {
    HvLoading
  } from "@hitachivantara/uikit-react-core";

const useStyles = makeStyles((theme) => ({
    loaderBackground: {
    width: "100%",
    height: "100%",
    position: "fixed",
    top: 0,
    zIndex: 99999,
    background: "rgba(255,255,255, 0.7)"
    },
    loaderContent: {
        position: "absolute",
        marginLeft: "50%",
        top: "50%",
    }
  }));


const LoaderView = (props) => {
const styling = useStyles();
  return (<>
       {props.loader && <div className={styling.loaderBackground}>
        <HvLoading className={styling.loaderContent}/>    
      </div>}
      </>
  );
};



export default LoaderView;

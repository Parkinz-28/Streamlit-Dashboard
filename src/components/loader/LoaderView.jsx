import { makeStyles } from "@mui/styles";
import {
    HvLoading, HvTypography
  } from "@hitachivantara/uikit-react-core";
import { ICONS } from "@assets/icons/icons";
import { Deploy } from "@hitachivantara/uikit-react-icons";
import styled, { keyframes } from "styled-components";

const iconAnimation = keyframes`
0% {
  transform: translatex(0px) translatey(100px);
} 100% {
  transform: translatex(100px) translatey(0px);
}
` 
const LoaderPublish = styled.div`
position:absolute;
top:30px;
left:20px;
animation : ${iconAnimation} 2s linear infinite;
`
const useStyles = makeStyles((theme) => ({
    loaderBackground: {
    width: "100%",
    height: "100%",
    position: "fixed",
    top: 0,
    zIndex: 99999,
    background: "rgba(255,255,255, 0.5)"
    },
    loaderContent: {
      top: "30%",
      position: "absolute",
      left: "40%",
      width: "100%"
    },
    splashBackground:{
      display: "flex",
      top: "30%",
      borderRadius:"50%",
      background: theme.hv.palette.atmosphere.atmo1,
      position: "relative",
      left: "40%",
      width: 300,
      height:300,
      alignItems:"center",
      flexDirection:"column-reverse"
    },
    publishingText:{
      bottom: 55,
      fontSize: 14,
      fontWeight: 600,
      lineHeight: "21px",
      position:"absolute"
    }
  }));


const LoaderView = (props) => {
const styling = useStyles();
  return (<>
       {props.loader && <div className={styling.loaderBackground}>
        <div className={styling.splashBackground}>
          <LoaderPublish><img src={ICONS.DEPLOY}/></LoaderPublish>
          <HvTypography classes={{root:styling.publishingText}}>Publishing</HvTypography>
        </div>
      </div>}
      </>
  );
};



export default LoaderView;

import React from "react";
import { HvTypography, theme } from "@hitachivantara/uikit-react-core";
import { ICONS } from "@assets/icons/icons";
import styled, { keyframes } from "styled-components";
import { css } from '@emotion/css';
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
const styles = {
    loaderBackground: css({
    width: "100%",
    height: "100%",
    position: "fixed",
    top: 0,
    zIndex: 99999,
    background: "rgba(255,255,255, 0.5)"
    }),
    loaderContent: css({
      top: "30%",
      position: "absolute",
      left: "40%",
      width: "100%"
    }),
    splashBackground:css({
      display: "flex",
      top: "30%",
      borderRadius:"50%",
      background: theme.colors.atmo1,
      position: "relative",
      left: "40%",
      width: 300,
      height:300,
      alignItems:"center",
      flexDirection:"column-reverse"
    }),
    publishingText: css({
      bottom: 55,
      fontSize: 14,
      fontWeight: 600,
      lineHeight: "21px",
      position:"absolute"
    })
  };


const LoaderView = (props) => {
const styling = styles;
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



export default React.memo(LoaderView);

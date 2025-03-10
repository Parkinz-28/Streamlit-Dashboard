import React from "react";
import { HvBannerContent } from "@hitachivantara/uikit-react-core";
import { Info } from "@hitachivantara/uikit-react-icons";
import { css } from "@emotion/css";
import PropTypes from "prop-types";

const styles ={
    bannerContent: css({
        "& .HvBannerActionContainer-actionContainer": {
          display: "none"
        },
        "& .HvBannerContent-default": {
          height: "32px"
        },
        "& .HvBannerContent-action": {
          display: "none",
        },
        "& .HvBannerContent-message": {
          padding: "0",
          paddingLeft: "8px"
        },
        "& .HvMessageContainer-message":{
          marginRight: "unset"
        }
      })
};
const RequestBanner = (props)=> { 
    const styling = styles;

    return  ( 
    <div className={styling.bannerContent}>
    <HvBannerContent
     id={"request-banner"}
     content={props?.status}
     customIcon={<Info />}
     open 
     variant={props?.variant}
     />
    </div>)
   }
   RequestBanner.propTypes = {
    variant: PropTypes.string,
    status: PropTypes.string
  }; 

   export default React.memo(RequestBanner);
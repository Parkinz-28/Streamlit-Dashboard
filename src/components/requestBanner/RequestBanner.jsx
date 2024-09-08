import React from "react";
import { HvBannerContent } from "@hitachivantara/uikit-react-core";
import { Info } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import PropTypes from "prop-types";
import { DEFAULT } from "@core/constants";

const useStyles = makeStyles(() => ({
    bannerContent: {
        "& .HvActionContainer-iconContainer": {
          display: "none"
        },
        "& .HvBannerContent-default": {
          height: "32px"
        }
      }
}));
const RequestBanner = (props)=> { 
    const styling = useStyles();

    return  ( 
    <div className={styling.bannerContent}>
    <HvBannerContent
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

   RequestBanner.defaultProps = {
    variant: DEFAULT
  };
   export default React.memo(RequestBanner);
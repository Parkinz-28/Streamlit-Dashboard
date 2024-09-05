import React from "react";
import { HvBannerContent } from "@hitachivantara/uikit-react-core";
import { Info } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { DEFAULT,PRIVATE, PUBLIC } from "@core/constants";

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
    const { t } = useTranslation();
    const styling = useStyles();
    const status = !props?.isPublic ? PRIVATE.toLowerCase() : PUBLIC.toLowerCase()

    return  ( 
    <div className={styling.bannerContent}>
    <HvBannerContent
     content={`${t("ApproveRequestMsg")} ${status}.`}
     customIcon={<Info />}
     open 
     variant={props?.variant}
     />
    </div>)
   }
   RequestBanner.propTypes = {
    variant: PropTypes.string,
    isPublic: PropTypes.bool
  }; 

   RequestBanner.defaultProps = {
    variant: DEFAULT
  };
   export default React.memo(RequestBanner);
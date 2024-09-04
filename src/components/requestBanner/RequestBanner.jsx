import React from "react";
import { HvBannerContent } from "@hitachivantara/uikit-react-core";
import { Info } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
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
    const { t } = useTranslation();
    const styling = useStyles();
    const status = props?.newStatus?.toLowerCase() ?? t("Public")?.toLowerCase();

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
    newStatus: PropTypes.string
  }; 

   RequestBanner.defaultProps = {
    variant: DEFAULT
  };
   export default React.memo(RequestBanner);
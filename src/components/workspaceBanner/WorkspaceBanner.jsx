import React from 'react';
import { css } from "@emotion/css";
import { HvBanner } from '@hitachivantara/uikit-react-core';

const styles = {

    banner:css({
        minWidth: "100%",
        "& .HvBannerActionContainer-closeAction": {
          display: "none",
        },
        "& .HvButton-icon": {
          display: "none",
        },
        "& .HvBannerActionContainer-actionsInnerContainer":  {
          marginTop: "0px"
        },
        "& .HvBannerContent-actionsInnerContainer": {
          marginTop: "0px"
        },
    }),
    bannerTop:css({
        position:'relative',
        zIndex: 0
    }),
}
const WorkspaceBanner = (props) => {
 const classes = styles;
  return (
    <HvBanner
        open
        classes={{
            root: classes.banner,
            anchorOriginTopCenter: classes.bannerTop
        }}
        id="workspace-banner"
        offset={0}
        showIcon
        actionsPosition="bottom-right"
        {...props}
    />
  )
}

export default WorkspaceBanner;
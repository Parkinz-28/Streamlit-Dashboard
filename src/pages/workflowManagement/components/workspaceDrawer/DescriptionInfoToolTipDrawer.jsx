import React, { useState, useRef } from "react";
import { Info } from "@hitachivantara/uikit-react-icons";
import { HvGrid, HvTypography, theme } from "@hitachivantara/uikit-react-core";
import { Popper } from "@mui/material";
import { css } from "@emotion/css";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";

const styles = {
  popperStyle: css({
    boxShadow: "0 2px 12px rgb(65 65 65 / 12%)",
    padding: 15,
    borderRadius: 4,
    width: 255,
    backgroundColor: theme.colors.atmo1,
  }),
};

function DescriptionInfoTooltipDrawer({ data }) {
  const { t } = useTranslation();
  const classes = styles;
  const [showTooltip, setShowTooltip] = useState(false);
  const ref = useRef(null);

  return (
    <>
      <HvGrid
        variant="semantic"
        icon
        aria-label="Info"
        ref={ref}
        onMouseLeave={() => setShowTooltip(false)}
        onMouseOver={() => setShowTooltip(true)}
      >
        <Info />
      </HvGrid>
      <Popper
        open={showTooltip}
        anchorEl={ref.current}
        placement="bottom-start"
        className={classes.popperStyle}
        modifiers={[
          {
            name: "flip",
            enabled: true,
            options: {
              altBoundary: false,
              rootBoundary: "viewport",
              padding: 8,
            },
          },
        ]}
      >
        <HvTypography>
          {data?.description ? data?.description : t("TaskDescriptionMissing")}
        </HvTypography>
      </Popper>
    </>
  );
}

export default React.memo(DescriptionInfoTooltipDrawer);

DescriptionInfoTooltipDrawer.propTypes = {
  data: PropTypes.object,
};

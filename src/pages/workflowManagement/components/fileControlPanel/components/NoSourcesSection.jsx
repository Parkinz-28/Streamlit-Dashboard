import React from "react";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { css } from "@emotion/css";
import { theme, HvTypography } from "@hitachivantara/uikit-react-core";
import PropTypes from "prop-types";

const styles = {
  noSourceContainer: css({
    width: "100%",
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  }),
  noSourceBody: css({
    width: "75px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center"
  }),
  noSourceText: css({
    marginTop: "15px",
    color: theme.colors.secondary_60
  })
};

const NoSourcesSection = ({height}) => {
  const { t } = useTranslation();

  return (
    <div className={styles.noSourceContainer} style={height && {"height": height}}>
      <div className={styles.noSourceBody}>
        <img alt="no-source" src={ICONS.NOPARAMETERS} />
        <HvTypography variant="caption1" className={styles.noSourceText}>{t("ControlPanel.NoSources")}</HvTypography>
      </div>
    </div>
  );
};

NoSourcesSection.propTypes = {
  height : PropTypes.string
};

export default NoSourcesSection;

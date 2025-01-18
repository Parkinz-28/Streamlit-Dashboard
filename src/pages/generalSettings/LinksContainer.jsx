import React from "react";
import { HvInput, HvTypography } from "@hitachivantara/uikit-react-core";
import { css } from "@emotion/css";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";

const styles = {
  inputDefaultStyle: css({
    marginBottom: "12px",
  }),
  linksTitle: css({
    fontSize: "16px",
  }),
};

const LinksInput = React.memo(({ label, value, error, errorMessage, onChange, onBlur }) => {
  const classes = styles;

  return (
    <HvInput
      id={`general-${label}`}
      name={label}
      disabled={false}
      label={label}
      disableClear
      inputProps={{ autoComplete: "off", "aria-label": label }}
      className={classes.inputDefaultStyle}
      placeholder="Enter a valid URL"
      value={value}
      onChange={(e) => onChange(label, e.target.value)}
      onBlur={(e) => onBlur(label, e.target.value)}
      status={error ? "invalid" : "valid"} // Check if there's an error for this link
      statusMessage={error ? errorMessage : ""}
    />
  );
});

LinksInput.propTypes = {
  label: PropTypes.string,
  value: PropTypes.string,
  error: PropTypes.bool, 
  errorMessage: PropTypes.string,
  onChange: PropTypes.func,
  onBlur: PropTypes.func
};


const LinksContainer = ({ linksData, onInputChange, errors, onBlurChange }) => {
  const classes = styles;
  const { t } = useTranslation();

  if (!linksData || linksData.length === 0) {
    return null; // or display a loading state
  }

  return (
    <>
      <HvTypography
        id="links-title"
        variant="3xlTitle"
        className={classes.linksTitle}
      >
        {t("Links")}
      </HvTypography>
      {linksData.map((field, index) => {
        const error = errors?.links?.[index]?.value;
        const errorMessage = error ? errors.links[index].value.message : "";

        return (
          <LinksInput
            key={field.label}
            label={field.label}
            value={field.value}
            error={error}
            errorMessage={errorMessage}
            onChange={onInputChange}
            onBlur={onBlurChange}
          />
        );
      })}
    </>
  );
};

LinksContainer.propTypes = {
  linksData: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string,
      value: PropTypes.string
    })
  ).isRequired,
  onInputChange: PropTypes.func,
  onBlurChange: PropTypes.func,
  errors: PropTypes.shape({
    links: PropTypes.arrayOf(
      PropTypes.shape({
        value: PropTypes.shape({
          message: PropTypes.string,
        }),
      })
    ),
  }),
};

export default React.memo(LinksContainer);

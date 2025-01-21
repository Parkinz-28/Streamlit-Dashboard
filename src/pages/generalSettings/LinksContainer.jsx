import React from "react";
import { Controller } from "react-hook-form";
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

const LinksInput = React.memo(({ key, label, control, name, error, errorMessage, onBlur }) => {
  const classes = styles;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <HvInput
          {...field}
          id={`general-${label}`}
          label={label}
          disableClear
          inputProps={{ autoComplete: "off", "aria-label": label }}
          className={classes.inputDefaultStyle}
          placeholder="Enter a valid URL"
          onBlur={(e) => onBlur(label, e.target.value)}
          status={error ? "invalid" : "valid"}
          statusMessage={error ? errorMessage : ""}
        />
      )}
    />
  );
});

LinksInput.propTypes = {
  key: PropTypes.string,
  label: PropTypes.string,
  control: PropTypes.object.isRequired,
  name: PropTypes.string.isRequired,
  error: PropTypes.bool,
  errorMessage: PropTypes.string,
  onBlur: PropTypes.func,
};

const LinksContainer = ({ control, linksData, errors, onBlurChange }) => {
  const classes = styles;
  const { t } = useTranslation();

  if (!linksData || linksData.length === 0) {
    return null;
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
            name={`links[${index}].value`}
            control={control}
            error={error}
            errorMessage={errorMessage}
            onBlur={onBlurChange}
          />
        );
      })}
    </>
  );
};

LinksContainer.propTypes = {
  control: PropTypes.object,
  linksData: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string,
      value: PropTypes.string,
    })
  ).isRequired,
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


import React from 'react';
import PropTypes from 'prop-types';
import { HvButton }  from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";

const MmntArresterButtonComp = ({ id, category, disabled, onClick, startIcon, iconSrc, iconAlt, className, label }) => {

  const useStyles = makeStyles((theme) => ({
    iconStyle: {
      width: "40px",
      height: "50px",
      marginTop: "50px",
      marginBottom: "30px",
    },
  }));

  const classes = useStyles();

  return (
    <>
      <img alt={iconAlt} src={iconSrc} className={classes.iconStyle} />
      <HvButton
        id={id}
        category={category}
        disabled={disabled}
        onClick={onClick}
        startIcon={startIcon}
        className={className}
      >
        {label}
      </HvButton>
    </>
  );
};

MmntArresterButtonComp.propTypes = {
  id: PropTypes.string.isRequired,
  category: PropTypes.string.isRequired,
  disabled: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
  startIcon: PropTypes.element,
  iconSrc: PropTypes.string.isRequired,
  iconAlt: PropTypes.string.isRequired,
  className: PropTypes.string,
  label: PropTypes.string.isRequired
};

export default MmntArresterButtonComp;
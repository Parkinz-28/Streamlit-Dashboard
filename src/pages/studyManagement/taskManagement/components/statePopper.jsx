import React, { useState, useRef } from "react";
import {
  HvDropDownMenu,
  HvListContainer,
  HvPanel,
  HvListItem
} from "@hitachivantara/uikit-react-core";
import Popper from "@mui/material/Popper";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import styles from "../../styles"

const StatePopper = ({ handleTaskStateChange }) => {
  
  const { t } = useTranslation();
  const [anchorEl, setAnchorEl] = useState(null);
  const [openPopper, setOpenPopper] = useState(false);
  const stateButtonRef = useRef(null);
  const classes = styles();

  const handleDropdownClick = (event, item) => {
    if (item.id === "state") {
      setAnchorEl(stateButtonRef.current);
      setOpenPopper(true);
    }
  };

  const handleStateChange = (state) => {
    handleTaskStateChange(state);
    setOpenPopper(false);
  };

  const handleToggle = (event, isOpen) => {
    if (!isOpen) {
      setOpenPopper(false);
    }
  };

  const stateOptions = [
    { id: "active", label: t("StudyManagement.ActiveLable") },
    { id: "decommissioned", label: t("StudyManagement.DecommissionedLabel") }
  ];

  const menuItems = [
    { id: "state", label: t("Projects.State"), showNavIcon: true  }
  ];

  return (
    <div className={classes.actionContainer}>
      <HvDropDownMenu
        id="dropdown-menu-child"
        onClick={handleDropdownClick}
        className={classes.stateButton}
        classes={{
          menuList: classes.stateButton,
        }}
        dataList={menuItems}
        keepOpened={true}
        ref={stateButtonRef}
        onToggle={handleToggle}
      />
      <Popper
        id="state-popper"
        open={openPopper}
        anchorEl={anchorEl}
        placement="right-start"
        className={classes.popper}
        modifiers={[
          {
            name: 'offset',
            options: {
              offset: [0, 0],
            },
          },
          {
            name: 'preventOverflow',
            options: {
              boundary: 'viewport',
            },
          },
        ]}
      >
        <HvPanel className={classes.contextSubmenuStyle}>
          <HvListContainer interactive>
            {stateOptions.map((option) => (
              <HvListItem
                key={option.id}
                onClick={() => handleStateChange(option.id)}
              >
                {option.label}
              </HvListItem>
            ))}
          </HvListContainer>
        </HvPanel>
      </Popper>
    </div>
  );
};

StatePopper.propTypes = {
  handleTaskStateChange: PropTypes.func.isRequired
};

export default StatePopper;
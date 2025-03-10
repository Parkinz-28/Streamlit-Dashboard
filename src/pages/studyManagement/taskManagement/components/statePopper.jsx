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
import { css } from "@emotion/css";

const styles = {
  actionContainer: css({
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
  }),
  stateButton: css({
    "& .HvListItem-withEndAdornment": {
      paddingRight: "15px",
      paddingLeft: "0px",
    },
  }),
  popper: css({
    zIndex: 1300,
    display: "flex",
    alignItems: "center",
  }),
  contextSubmenuStyle: css({
    maxWidth: "300px",
    right: "85px",
    top: "30px",
    boxShadow: "0px 2px 12px 0px rgba(65, 65, 65, 0.12)",
    maxHeight: "50vh",
    borderRadius: "4px",
    minWidth: "180px",
    "& .HvListItem-root": {
      height: "30px",
    },
  }),
};

const StatePopper = ({ handleTaskStateChange }) => {
  
  const { t } = useTranslation();
  const [anchorEl, setAnchorEl] = useState(null);
  const [openPopper, setOpenPopper] = useState(false);
  const stateButtonRef = useRef(null);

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
    { id: "active", label: t("StudyManagement.ActiveLabel") },
    { id: "decommissioned", label: t("StudyManagement.DecommissionedLabel") }
  ];

  const menuItems = [
    { id: "state", label: t("Projects.State"), showNavIcon: true  }
  ];

  return (
    <div className={styles.actionContainer}>
      <HvDropDownMenu
        id="dropdown-menu-child"
        onClick={handleDropdownClick}
        className={styles.stateButton}
        classes={{
          menuList: styles.stateButton,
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
        className={styles.popper}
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
        <HvPanel className={styles.contextSubmenuStyle}>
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
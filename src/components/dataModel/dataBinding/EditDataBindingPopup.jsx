import React from "react";
import {
  HvListContainer,
  HvListItem,
  HvPanel,
  theme,
} from "@hitachivantara/uikit-react-core";
import Popper from "@mui/material/Popper";
import ClickAwayListener from "@mui/material/ClickAwayListener";
import { Edit, Delete } from "@hitachivantara/uikit-react-icons";

import { DELETE, EDIT, ESCAPE } from "@core/constants";
import PropTypes from "prop-types";
import { css } from "@emotion/css";

const EditDataBindingPopup = (props) => {
  const open = Boolean(props.anchorEl);

  const styles = {
    row2: css({
      color: theme.colors.brand,
    }),
    fontStyle: css({
      fontSize: "small",
    }),
    editPaper: css({
      padding: 10,
      borderRadius: 4,
      boxShadow: "0 2px 12px rgb(65 65 65 / 30%)",
      minWidth: "max-content"
    }),
    popperProfile: css({
      zIndex: 1300,
    }),
  };

  const classes = styles;

  // Close the edit/delete popup
  const handleClose = () => {
    props.setAnchorEl(null);
  };

  // Close popup on escape key
  const keydownHandler = (event) => {
    if (event.key === ESCAPE) {
      handleClose();
    }
  };

  // Open data binding dialog on edit click
  const editButtonHandler = () => {
    props.onEdit();
    handleClose();
  };

  // Delete binding value
  const deleteButtonHandler = () => {
    props.onDelete();
    handleClose();
  };

  return (
    <Popper
      open={open}
      anchorEl={props.anchorEl}
      id="account-popper"
      className={classes.popperProfile}
      onKeyDown={(e) => {
        keydownHandler(e);
      }}
      disablePortal={props.disablePortal}
    >
      <HvPanel className={classes.editPaper} placement="bottomStart" id={"edit-paper"}>
        <ClickAwayListener onClickAway={handleClose} mouseEvent="onMouseDown">
          <HvListContainer autoFocusItem={open} id="account-menuList">
            {props.displayEdit && (
              <HvListItem
                selectable
                id={"edit-btn"}
                onClick={editButtonHandler}
                startAdornment={<Edit />}
              >
                {EDIT}
              </HvListItem>
            )}
            <HvListItem
              className={classes.row2}
              selectable
              id={"delete-btn"}
              onClick={deleteButtonHandler}
              startAdornment={
                <Delete color={[theme.colors.brand, theme.colors.secondary]} />
              }
            >
              {DELETE}
            </HvListItem>
          </HvListContainer>
        </ClickAwayListener>
      </HvPanel>
    </Popper>
  );
};

EditDataBindingPopup.propTypes = {
  anchorEl: PropTypes.bool,
  setAnchorEl: PropTypes.func,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  displayEdit: PropTypes.bool,
  disablePortal: PropTypes.bool,
};

export default React.memo(EditDataBindingPopup);

import React from "react";
import { HvListItem, theme } from "@hitachivantara/uikit-react-core";
import MenuItem from "@mui/material/MenuItem";
import Popper from "@mui/material/Popper";
import Paper from "@mui/material/Paper";
import ClickAwayListener from "@mui/material/ClickAwayListener";
import MenuList from "@mui/material/MenuList";
import { Edit, Delete } from "@hitachivantara/uikit-react-icons";

import { DELETE, EDIT, ESCAPE } from "@core/constants";
import PropTypes from "prop-types";
import { css } from "@emotion/css";

const EditDataBindingPopup = (props) => {
  const open = Boolean(props.anchorEl);

  const styles = {
    row1: css({
      padding: 0,
    }),
    row2: css({
      padding: 0,
      "& .HvListItem-withStartAdornment": {
        color: theme.colors.brand,
      },
    }),
    fontStyle: css({
      fontSize: "small",
    }),
    editPaper: css({
      width: "100px",
      boxShadow: "0 2px 12px rgb(65 65 65 / 30%)",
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
    >
      <Paper className={classes.editPaper} placement="bottomStart">
        <ClickAwayListener onClickAway={handleClose} mouseEvent="onMouseDown">
          <MenuList autoFocusItem={open} id="account-menuList">
          {props.displayEdit &&
            <MenuItem className={classes.row1} onClick={editButtonHandler}>
              <HvListItem startAdornment={<Edit />}>{EDIT}</HvListItem>
            </MenuItem>}
            <MenuItem className={classes.row2} onClick={deleteButtonHandler}>
              <HvListItem
                startAdornment={
                  <Delete
                    color={[
                      theme.colors.brand,
                      theme.colors.secondary,
                    ]}
                  />
                }
              >
                {DELETE}
              </HvListItem>
            </MenuItem>
          </MenuList>
        </ClickAwayListener>
      </Paper>
    </Popper>
  );
};

EditDataBindingPopup.propTypes = {
  anchorEl: PropTypes.bool,
  setAnchorEl: PropTypes.func,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  displayEdit: PropTypes.bool
}

EditDataBindingPopup.defaultProps = {
  displayEdit: true
}
export default React.memo(EditDataBindingPopup);

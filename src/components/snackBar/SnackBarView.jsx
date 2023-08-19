import React from 'react';
import { useSelector, useDispatch } from "react-redux";
import { HvSnackbar } from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { Portal } from "@mui/base";

import {
  SNACKBAR_AUTO_HIDE_DURATION,
  SNACKBAR_TRANSITION_DURATION,
  CLICK_AWAY
} from "core/constants";
import { closeSnackBar } from "components/snackBar/store/snackBarSlice";

const useStyles = makeStyles((theme) => ({
  snackBarPosition: {
    position: "fixed",
  },
}));

const SnackBarView = (props) => {
  const classes = useStyles();
  const dispatch = useDispatch();

  const snackBarState = useSelector((store) => store.snackBarStore);

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    dispatch(closeSnackBar());
  };

  return (
    <>
      <Portal>
        <HvSnackbar
          classes={{
            anchorOriginTopRight: classes.snackBarPosition,
          }}
          transitionDuration={SNACKBAR_TRANSITION_DURATION}
          autoHideDuration={SNACKBAR_AUTO_HIDE_DURATION}
          offset={0}
          showIcon
          open={props.customized ? props.openSnack : snackBarState.open}
          onClose={props.customized ? props.handleSnackClose : handleSnackClose}
          label={props.customized ? props.snackMessage : snackBarState.message}
          variant={props.customized ? props.variant : snackBarState.variant}
        />
      </Portal>
    </>
  );
};

export default React.memo(SnackBarView);

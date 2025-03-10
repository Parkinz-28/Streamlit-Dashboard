import React,{useEffect} from 'react';
import { useSelector, useDispatch } from "react-redux";
import { HvButton, useHvSnackbar } from "@hitachivantara/uikit-react-core";
import { resetMessage } from "@components/snackBar/store/snackBarSlice";
import { Close } from "@hitachivantara/uikit-react-icons";
import { css } from "@emotion/css";

const styles = {
    actionStyle: css({
      position:"static",
      paddingLeft: "0px !important",
      marginLeft: "-50px",
      cursor: "pointer",
    }),
}
const SnackBarView = (props) => {
  const classes = styles;
  const dispatch = useDispatch();
  const { enqueueSnackbar, closeSnackbar } = useHvSnackbar();
  const snackBarState = useSelector((store) => store.snackBarStore);
 
  const snackMessage = props.customized ? props.snackMessage : snackBarState.message;
  const snackVariant = props.customized ? props.variant : snackBarState.variant;

  useEffect(() => {
    if (snackMessage != '') {
      let snackeBarId = enqueueSnackbar(snackMessage, {
        variant: snackVariant, action: (key) => (<div>
          <HvButton icon size='xs' variant="secondaryGhost" className={classes.actionStyle} onClick={() => { closeSnackbar(snackeBarId) }}>
            {<Close />}
          </HvButton>
        </div>)
      })
      dispatch(resetMessage())
    }
  }, [snackMessage])

  return (<></>);
};

export default React.memo(SnackBarView);

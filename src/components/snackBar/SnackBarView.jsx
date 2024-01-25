import React,{useEffect} from 'react';
import { useSelector, useDispatch } from "react-redux";
import { useHvSnackbar } from "@hitachivantara/uikit-react-core";
import { resetMessage } from "@components/snackBar/store/snackBarSlice";
import { Close } from "@hitachivantara/uikit-react-icons";
import { makeStyles, } from "@mui/styles";

const useStyles = makeStyles(() => ({
    actionStyle: {
      paddingLeft: "0px !important",
      marginLeft: "-60px",
      backgroundColor: "unset",
      border: "none",
      cursor: "pointer",
    },
  }))
const SnackBarView = (props) => {
  const classes = useStyles();
  const dispatch = useDispatch();
  const { enqueueSnackbar, closeSnackbar } = useHvSnackbar();
  const snackBarState = useSelector((store) => store.snackBarStore);
 
  const snackMessage = props.customized ? props.snackMessage : snackBarState.message;
  const snackVariant = props.customized ? props.variant : snackBarState.variant;

  useEffect(()=>{
    if(snackMessage != ''){
      let snackeBarId = enqueueSnackbar(snackMessage,{variant: snackVariant, action: (key) =>(<div>
        <button className={classes.actionStyle} onClick={()=> {closeSnackbar(snackeBarId)}}>
        {<Close />}
        </button>
      </div>)})
      dispatch(resetMessage())
    }
  },[snackMessage])

  return (<></>);
};

export default React.memo(SnackBarView);

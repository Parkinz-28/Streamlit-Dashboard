import React,{useEffect} from 'react';
import { useSelector, useDispatch } from "react-redux";
import { useHvSnackbar } from "@hitachivantara/uikit-react-core";
import { resetMessage } from "@components/snackBar/store/snackBarSlice";

const SnackBarView = (props) => {
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useHvSnackbar();
  const snackBarState = useSelector((store) => store.snackBarStore);
 
  const snackMessage = props.customized ? props.snackMessage : snackBarState.message;
  const snackVariant = props.customized ? props.variant : snackBarState.variant;

  useEffect(()=>{
    if(snackMessage != ''){
      enqueueSnackbar(snackMessage,{variant: snackVariant})
      dispatch(resetMessage())
    }
  },[snackMessage])

  return (<></>);
};

export default React.memo(SnackBarView);

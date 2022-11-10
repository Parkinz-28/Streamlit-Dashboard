import { HvSnackbar } from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { Portal } from '@mui/base';
import { SNACKBAR_AUTO_HIDE_DURATION, SNACKBAR_TRANSITION_DURATION } from "./../../core/constants";

const useStyles = makeStyles((theme) => ({
    snackBarPosition: {
        position: "absolute"
    }
}));

const SnackBarView = (props) => {
    const classes = useStyles();
    return (
        <>
            <Portal>
                <HvSnackbar classes={{
                    anchorOriginTopRight: classes.snackBarPosition
                }}
                    transitionDuration={SNACKBAR_TRANSITION_DURATION}
                    autoHideDuration={SNACKBAR_AUTO_HIDE_DURATION}
                    offset={0}
                    showIcon
                    open={props.openSnack}
                    onClose={props.handleSnackClose}
                    label={props.snackMessage}
                    variant={props.variant}
                />
            </Portal>
        </>
    );
};

export default SnackBarView;

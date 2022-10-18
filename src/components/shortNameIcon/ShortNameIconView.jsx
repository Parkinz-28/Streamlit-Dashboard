import { makeStyles } from "@mui/styles";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import PropTypes from "prop-types";
import { shortNameIconType } from "../../core/enums";

const useStyles = makeStyles((theme) => ({
    lightCircle: {
        height: "24px",
        width: "24px",
        borderRadius: "100px",
        boxSizing: "border-box",
        textAlign: "center",
        border: `1px solid ${theme.hv.palette.accent.acce1}`,
    },
    colorCircle:{
        height: "24px",
        width: "24px",
        borderRadius: "100px",
        boxSizing: "border-box",
        textAlign: "center",
        border: `1px solid ${theme.hv.palette.accent.acce2}`,
    },
    lightText: {
        textTransform: "uppercase",
        color: theme.hv.palette.accent.acce1,
        wordWrap: "break-word",
        lineHeight: "8px",
        marginTop: "6px",
    },
    colorText: {
        textTransform: "uppercase",
        color: theme.hv.palette.accent.acce2,
        wordWrap: "break-word",
        lineHeight: "8px",
        marginTop: "6px"
    },
    darkEnabledCircle: {
        height: "45px",
        width: "45px",
        textAlign: "center",
        borderRadius: "100px",
        background: theme.hv.palette.accent.acce1,
        padding: "15px 12px"
    },
   darkDisabledCircle: {
        height: "45px",
        width: "45px",
        textAlign: "center",
        borderRadius: "100px",
        background: theme.hv.palette.atmosphere.atmo5,
        padding: "15px 12px"
    },
    darkText: {
        height: "13px",
        width:  "17px",
        alignItems: "center",
        textAlign: "center",
        textTransform: "uppercase",
        color: theme.hv.palette.atmosphere.atmo1
    },
}));
function ShortNameIconView(props) {
    const classes = useStyles();
    return (
        <>
            {props.iconType === shortNameIconType.Light ?
                <div id='studyIcon' className={props.enabledColor ? classes.colorCircle : classes.lightCircle}>
                    <HvTypography variant="xxxsTitle" component="h6" className={props.enabledColor ? classes.colorText : classes.lightText}>
                        {props.shortTitle}
                    </HvTypography>
                </div> :
                <div id='projectIcon' className={props.enabled ? classes.darkEnabledCircle : classes.darkDisabledCircle}>
                    <HvTypography className={classes.darkText}>
                        {props.shortTitle}
                    </HvTypography>
                </div>}
              
        </>
    );
};

ShortNameIconView.propTypes = {
    shortTitle: PropTypes.string,
    iconType: PropTypes.string,
    enabled: PropTypes.bool,
    enabledColor: PropTypes.bool
}
ShortNameIconView.defaultProps = {
    shortTitle: "--",
    iconType:  shortNameIconType.Dark,
    enabled:  true,
    enabledColor: false
    
}
export default ShortNameIconView;

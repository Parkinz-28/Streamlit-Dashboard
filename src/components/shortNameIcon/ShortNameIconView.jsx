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
    lightText: {
        textTransform: "uppercase",
        color: theme.hv.palette.accent.acce1,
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
                <div id='studyIcon' style={{ border:  props.shortTitleColor ? `1px solid ${props.shortTitleColor}` : "" }} className={classes.lightCircle}>
                    <HvTypography style={{ color:  props.shortTitleColor ? props.shortTitleColor : "" }} variant="xxxsTitle" component="h6" className={classes.lightText}>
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
    shortTitleColor: PropTypes.string
}
ShortNameIconView.defaultProps = {
    shortTitle: "--",
    iconType:  shortNameIconType.Dark,
    enabled:  true,
    
}
export default ShortNameIconView;

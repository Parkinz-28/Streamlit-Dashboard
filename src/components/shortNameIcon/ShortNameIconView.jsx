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
    darkSmallEnabledCircle: {
        height: "24px",
        width: "24px",
        textAlign: "center",
        borderRadius: "100px",
        background: theme.hv.palette.accent.acce1,
        padding: "4px 4px"
    },
    darkSmallDisabledCircle: {
        height: "24px",
        width: "24px",
        textAlign: "center",
        borderRadius: "100px",
        background: theme.hv.palette.atmosphere.atmo5,
        padding: "4px 4px"
    },
    h3Typo: {
        fontSize: "1.17em"
    }
}));
function ShortNameIconView(props) {
    const classes = useStyles();
    return (
        <>
            {props.iconType === shortNameIconType.Light ?
                <div id='studyIcon' className={props.selected ? classes.colorCircle : classes.lightCircle}>
                    <HvTypography component="h6" className={[props.selected ? classes.colorText : classes.lightText, classes.h3Typo ]}>
                        {props.shortTitle}
                    </HvTypography>
                </div> : props.iconType === shortNameIconType.Dark ?
                    <div id='projectIcon' className={props.enabled ? classes.darkEnabledCircle : classes.darkDisabledCircle}>
                        <HvTypography className={classes.darkText}>
                            {props.shortTitle}
                        </HvTypography>
                    </div> : props.iconType === shortNameIconType.DarkSmall ?
                    <div id='projectIcon' className={props.enabled ? classes.darkSmallEnabledCircle : classes.darkSmallDisabledCircle}>
                        <HvTypography className={classes.darkText}>
                            {props.shortTitle}
                        </HvTypography>
                    </div> : <></>
            }

        </>
    );
};

ShortNameIconView.propTypes = {
    shortTitle: PropTypes.string,
    iconType: PropTypes.string,
    enabled: PropTypes.bool,
    selected: PropTypes.bool
}
ShortNameIconView.defaultProps = {
    shortTitle: "--",
    iconType:  shortNameIconType.Dark,
    enabled:  true,
    selected: false

}
export default ShortNameIconView;

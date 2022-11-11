import { taskStatusEnum } from "../../core/enums";
import { useTheme } from "@mui/styles";
import PropTypes from "prop-types";

const StateIconView = (props) => {
    const theme = useTheme();
    let fillColor;
    if (props.type === taskStatusEnum.Draft) {
        fillColor = '';
    } else if (props.type === taskStatusEnum.Active) {
        fillColor = theme.hv.palette.accent.acce2;
    } else if (props.type === taskStatusEnum.Disabled) {
        fillColor = theme.hv.palette.atmosphere.atmo4;
    }
    return (
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="10" height="10" rx="5" fill={fillColor} stroke={theme.hv.palette.atmosphere.atmo4} />
        </svg>
    );
};
StateIconView.propTypes = {
    Type: PropTypes.string,
}

export default StateIconView;
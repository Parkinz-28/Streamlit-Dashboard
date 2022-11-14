import { makeStyles } from "@mui/styles";
import { HvDropdown } from "@hitachivantara/uikit-react-core";
import PropTypes from "prop-types";
import { useTranslation } from 'react-i18next';
import StateIconView from "../StateIcon/StateIconView";
const useStyles = makeStyles((theme) => ({
    root: {
        lineHeight: "32px",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        marginBottom: "5px"
    },
    icon: {
        float: "left",
        width: "22px",
        height: "22px",
    }
}));
function StateDropDownView(props) {
    const classes = useStyles();
    const { t } = useTranslation();
    const getStateList = (state) => {
        return state?.map((data, index) => {
            return {
                label: <><StateIconView type={data.label} />{"  "}{data.label}</>,
                selected: data.selected
            }
        });
    }
    return (
        <HvDropdown
            name={props.name}
            label={t('State')}
            required
            variableWidth={true}
            values={getStateList(props.stateValues)}
            status={props.parseStatus(props.name)}
            statusMessage={props.parseStatusMessage(props.name)}
            onChange={(selection) => {
                let value = selection?.label.props.children[2];
                props.setStateValues(props.stateValues.map((data, index) => {
                    data.selected = (value == data.label);
                    return data;
                }));
                props.setValue(props.name, value, { shouldValidate: false });
            }}
        />
    );
};

StateDropDownView.propTypes = {
    name: PropTypes.string,
    setStateValues: PropTypes.func,
    parseStatus: PropTypes.func,
    parseStatusMessage: PropTypes.func,
    setValue: PropTypes.func,
    stateValues: PropTypes.array,
}
export default StateDropDownView;
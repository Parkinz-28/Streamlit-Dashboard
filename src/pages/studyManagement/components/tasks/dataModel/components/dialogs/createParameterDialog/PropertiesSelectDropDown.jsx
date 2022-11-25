import React, { useState } from "react";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import {
    HvButton, HvDropDownMenu, HvTypography
} from "@hitachivantara/uikit-react-core";
import { defaultAppStyles } from "../../../../../../../../core/themes/defaultAppStyles";
import { Add } from "@hitachivantara/uikit-react-icons";
const useStyles = makeStyles((theme) => ({
    textWidth: { width: '85px' }
}));
function PropertiesSelectDropDown(props) {
    const { t } = useTranslation();
    const styling = useStyles();
    const theme = useTheme();
    const appStyles = defaultAppStyles();
    const [open, setOpen] = useState(false);
    return (
        <>
            <HvDropDownMenu
                disabled={props.disabledFlag}
                placement="left"
                icon={
                    <div className={appStyles.secondaryLayoutBtn}>
                        <HvButton
                            category="secondary"
                            startIcon={<Add color={theme.hv.palette.atmosphere.atmo1} />}
                        >
                            <HvTypography className={styling.textWidth} variant="highlightText">
                                {" "}
                                {t('NewProperty')}{" "}
                            </HvTypography>
                        </HvButton>
                    </div>
                }
                expanded={open}
                onClick={(e, s) => {
                    setOpen(!open);
                    props.getSelectedValue(s.label);
                }}
                onToggle={(e, s) => {
                    setOpen(s);
                }}
                dataList={props.propertyDataList} />
        </>
    );
};
PropertiesSelectDropDown.propTypes = {
    getSelectedValue: PropTypes.func,
}
export default PropertiesSelectDropDown;
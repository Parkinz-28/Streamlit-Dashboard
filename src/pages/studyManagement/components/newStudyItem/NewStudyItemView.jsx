import React, { useState } from "react";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import {
    HvButton, HvDropDownMenu, HvTypography
} from "@hitachivantara/uikit-react-core";
import { Add, DropDownXS } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "../../../../assets/icons/icons";
const useStyles = makeStyles((theme) => ({
    textWidth: { width: '61px', color: theme.hv.palette.atmosphere.atmo1 },
    DropDownMenuIconStyle: {
        '& .HvDropDownMenu-iconSelected svg .color0': {
            fill: theme.hv.palette.atmosphere.atmo1,
        }
    },
    labelStyle: {
        margin: "9px 32px 0px 0px"
    }
}));
function NewStudyItemView(props) {
    const { t } = useTranslation();
    const styling = useStyles();
    const theme = useTheme();
    const [open, setOpen] = useState(false);
    const DropDownData = [{ label: <HvTypography className={styling.labelStyle} variant="highlightText">{t("ComputingTask")}</HvTypography>, icon: <img src={ICONS.COMPUTINGTASK} /> },
    { label: <HvTypography className={styling.labelStyle} variant="highlightText">{t("DataModel")}</HvTypography>, icon: <img src={ICONS.DATAMODEL}></img> },
    { label: <HvTypography className={styling.labelStyle} variant="highlightText">{t("WorkFlow")}</HvTypography>, icon: <img src={ICONS.WORKFLOW}></img> }];
    return (
        <>
            <HvDropDownMenu
                placement="left"
                category="primary"
                className={styling.DropDownMenuIconStyle}
                icon={
                    <HvButton
                        startIcon={<Add color={theme.hv.palette.atmosphere.atmo1} />}
                    >
                        <HvTypography className={styling.textWidth} variant="highlightText">
                            {t("NewItemLabel")}
                        </HvTypography>
                        <DropDownXS color={theme.hv.palette.atmosphere.atmo1}></DropDownXS>
                    </HvButton>
                }
                expanded={open}
                onClick={(e, s) => {
                    // console.log("s.label.props.children", s.label.props.children);
                    props.getSelectedValue(s.label.props.children);
                }}
                onToggle={(e, s) => {
                    setOpen(s);
                }}
                dataList={DropDownData} />
        </>
    );
};
NewStudyItemView.propTypes = {
    getSelectedValue: PropTypes.func,
}
export default NewStudyItemView;
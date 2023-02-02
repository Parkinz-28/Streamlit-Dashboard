import React, { memo } from 'react'
import { makeStyles } from "@mui/styles";
import {
    HvDropDownMenu,
    HvTypography,
    HvContainer,
    HvStack,
} from "@hitachivantara/uikit-react-core";
import { Duplicate, Delete, FontSize } from "@hitachivantara/uikit-react-icons";
import Popper from "@mui/material/Popper";
import { useTranslation } from 'react-i18next'
import PropTypes from "prop-types";
import { SMALL, BIG, MID } from '../../../../../core/constants';

const useStyles = makeStyles((theme) => ({

    dropdown: {

        "& .HvDropDownMenu-baseContainer": {
            left: "652px",
            top: "329px",
            position: "relative"
        },

        "& .HvBaseDropdown-containerl": {
            left: "652px",
            top: "329px",
            position: "relative"
        },

        "& .HvIconBase-s": {
            display: "none",
        },
        "& .HvDropDownMenu-container": {
            visibility: "hidden",
        },
    },
    baseContainer: {
        "& .HvPanel-root": {
            width: "169px",
            padding: "20px",
        },
    },
    panelRight: {
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        width: "153px",
        height: "168px",
        padding: "20px",
        marginLeft: "22px",

        "& .HvTypography-root": {
            cursor: "pointer",
        },
    },
    popper: {
        left: "400px",
    },
    fontSizeSmall: {
        "& .HvBaseInput-input": {
            fontSize: "12px",
            lineHeight: "18px",
        },
    },
    fontSizeMid: {
        "& .HvBaseInput-input": {
            fontSize: "18px",
            lineHeight: "26px",
        },
    },
    fontSizeBig: {
        "& .HvBaseInput-input": {
            fontSize: "32px",
            lineHeight: "42px",
        },
    },
}));

const PlaneTextNodeContext = (props) => {

    const classes = useStyles();
    const { t } = useTranslation();

    const element = document.getElementById("dropMenu")

    if (element) {
        element.style.visibility = "hidden";
    }

    return (
        <>
            <div style={{ left: `${props?.position?.x - 20}px`, top: `${props?.position?.y - 30}px`, position: "absolute" }}>
                <HvDropDownMenu
                    id="dropMenu"
                    className={classes.dropdown}
                    expanded={props.openContext}
                    onClick={(e, item) => props.handleDropdownClick(e, item)}
                    disablePortal={true}
                    aria-label="dropdownMenu-1"
                    keepOpened={true}
                    classes={{ baseContainer: classes.baseContainer }}
                    dataList={[
                        { label: t("Copy"), id: 1, icon: <Duplicate /> },
                        { label: t("FontSize"), id: 2, showNavIcon: true, icon: <FontSize /> },
                        { label: t("Delete"), id: 3, icon: <Delete color={["acce3", "acce1"]} /> },
                    ]}

                    onToggle={(e, s) => {
                        e.preventDefault()
                        props.setOpenContext(s);
                        props.setAnchorEl(false);
                    }}
                />

                <Popper
                    id={props.popperId}
                    open={props.openPopper}
                    placement="right-start"
                    anchorEl={props.anchorEl}
                    className={classes.popper}
                >
                    <HvContainer className={classes.panelRight}>
                        <HvStack direction="column" withNavigation>
                            <HvTypography
                                onClick={() => { props.setFontSize(BIG); props.setSaveButton(false) }}
                                id="projectName"
                                variant="lTitle"
                            >
                                {t("Big")}
                            </HvTypography>
                            <HvTypography
                                onClick={() => { props.setFontSize(MID); props.setSaveButton(false) }}
                                id="projectName"
                                variant="xxsTitle"
                            >
                                {t("Medium")}
                            </HvTypography>
                            <HvTypography
                                onClick={() => { props.setFontSize(SMALL); props.setSaveButton(false) }}
                                id="projectName"
                                variant="normalText"
                            >
                                {t("Small")}
                            </HvTypography>
                        </HvStack>
                    </HvContainer>
                </Popper>
            </div>
        </>
    )
}

PlaneTextNodeContext.propTypes = {
    handleDropdownClick: PropTypes.func,
    position: PropTypes.object,
    openContext: PropTypes.bool,
    setOpenContext: PropTypes.func,
    setAnchorEl: PropTypes.func,
    setFontSize: PropTypes.func,
    openPopper: PropTypes.bool,
    popperId: PropTypes.string,
    anchorEl: PropTypes.oneOfType([PropTypes.object, PropTypes.bool])
};

export default memo(PlaneTextNodeContext)
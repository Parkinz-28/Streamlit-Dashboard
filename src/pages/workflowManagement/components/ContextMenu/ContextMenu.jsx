import React, { memo } from 'react'
import { makeStyles } from "@mui/styles";
import {
    HvDropDownMenu,
    HvTypography,
    HvContainer,
    HvStack,
} from "@hitachivantara/uikit-react-core";
import { Duplicate, Delete, FontSize,Doc } from "@hitachivantara/uikit-react-icons";
import Popper from "@mui/material/Popper";
import { useTranslation } from 'react-i18next'
import PropTypes from "prop-types";
import { SMALL, BIG, MID, NODE_TEXT, NODE_TASK, PAN } from '../../../../core/constants';
import ConfirmationDialogView from '../../../../components/confirmationDialog/ConfimationDialogView';
import { useSelector } from 'react-redux';
import { useRef } from "react"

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

const ContextMenu = (props) => {

    const {
        contextNode,
        popperId,
        openPopper,
        anchorEl,
        setAnchorEl,
        setFontSize,
        setSaveButton,
        position,
        setOpenContext,
        openContext,
        handleDropdownClick,
        deleteNodeConfirmation,
        setDeleteNodeConfirmation,
        deletNodeConfirmation,
        deleteNodeConfirmationClose,
        useCloseIfOutsideWindow
    } = props

    const classes = useStyles();
    const { t } = useTranslation();

    const element = document.getElementById("dropMenu")
    const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
    const wrapperRef = useRef(null);
    useCloseIfOutsideWindow(wrapperRef);

    if (element) {
        element.style.visibility = "hidden";
    }

    let nodeDataList = []

    if (contextNode && contextNode.type === NODE_TEXT) {
        nodeDataList = [
            { label: t("Copy"), id: 1, icon: <Duplicate /> },
            { label: t("FontSize"), id: 2, showNavIcon: true, icon: <FontSize /> },
            { label: t("Delete"), id: 3, icon: <Delete color={["acce3", "acce1"]} /> },

        ]
    }

    else if (contextNode && contextNode.type === NODE_TASK) {
        nodeDataList = [
            { label: t("Copy"), id: 4, icon: <Duplicate /> },
            // { label: t("EDITPROJECT"), id: 5, icon: <Edit /> },
            { label: t("Delete"), id: 6, icon: <Delete color={["acce3", "acce1"]} /> },
        ]
    }

    // FOR FUTURE REFRENCE added function to open context on right click on pan

    else if (contextNode && contextNode.type === PAN) {
        nodeDataList = [
            { label: t("Paste"), id: 7, icon: <Doc />},
        ]
    }

    // popper component for text node for changing the text size, rendering it only if text node context is open
    const textNodePopper = (
        <Popper
            id={popperId}
            open={openPopper}
            placement="right-start"
            anchorEl={anchorEl}
            className={classes.popper}
        >
            <HvContainer className={classes.panelRight}>
                <HvStack direction="column" withNavigation>
                    <HvTypography
                        onClick={() => { setFontSize(BIG); setSaveButton(false) }}
                        id="projectName"
                        variant="lTitle"
                    >
                        {t("Big")}
                    </HvTypography>
                    <HvTypography
                        onClick={() => { setFontSize(MID); setSaveButton(false) }}
                        id="projectName"
                        variant="xxsTitle"
                    >
                        {t("Medium")}
                    </HvTypography>
                    <HvTypography
                        onClick={() => { setFontSize(SMALL); setSaveButton(false) }}
                        id="projectName"
                        variant="normalText"
                    >
                        {t("Small")}
                    </HvTypography>
                </HvStack>
            </HvContainer>
        </Popper>
    )


    return (
        <>
            <div ref={wrapperRef} style={{ left: `${position?.x - 20}px`, top: `${position?.y - 40}px`, position: "absolute" }}>
                <HvDropDownMenu
                    id="dropMenu"
                    className={classes.dropdown}
                    expanded={openContext}
                    onClick={(e, item) => handleDropdownClick(e, item)}
                    disablePortal={true}
                    aria-label="dropdownMenu-1"
                    keepOpened={true}
                    classes={{ baseContainer: classes.baseContainer }}
                    dataList={nodeDataList}

                    onToggle={(e, s) => {
                        e.preventDefault()
                        setOpenContext(s);
                        setAnchorEl(false);
                    }}
                />
                {contextNode && contextNode.type === NODE_TEXT ? textNodePopper : ""}

                <ConfirmationDialogView
                    confirmationMsg={deleteNodeConfirmation}
                    setConfirmationMsg={setDeleteNodeConfirmation}
                    messageId={workSpaceSliceInfo?.conformationPopUpState?.popupMessage}
                    onConfirmation={deletNodeConfirmation}
                    confirmationDialogClose={deleteNodeConfirmationClose}
                    titleId={workSpaceSliceInfo?.conformationPopUpState?.popupTitle}
                    defaultButton={workSpaceSliceInfo?.conformationPopUpState?.defaultButton}
                    showCancelButton={workSpaceSliceInfo?.conformationPopUpState?.showCancelButton}
                />
            </div>
        </>
    )
}

ContextMenu.propTypes = {
    handleDropdownClick: PropTypes.func,
    position: PropTypes.object,
    openContext: PropTypes.bool,
    setOpenContext: PropTypes.func,
    setAnchorEl: PropTypes.func,
    setFontSize: PropTypes.func,
    openPopper: PropTypes.bool,
    popperId: PropTypes.string,
    anchorEl: PropTypes.oneOfType([PropTypes.object, PropTypes.bool]),
    nodeType: PropTypes.string,
    contextNode: PropTypes.object
};

export default memo(ContextMenu)
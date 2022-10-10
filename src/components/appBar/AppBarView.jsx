import React, { useState } from "react";
import { People, Alert, Settings } from "@hitachivantara/uikit-react-icons"
import { HvHeader, HvButton, HvBadge, HvHeaderBrand, HvHeaderActions, HvAvatar } from "@hitachivantara/uikit-react-core";
import PropTypes from "prop-types";
import useAppBar from "./useAppBar";
import ProfilePopup from "../profilePopup/ProfilePopup";
import StudyLogo from "./component/StudyLogo"
import HitachiLogo from "./component/HitachiLogo";
import ProjectNavigation from "./component/ProjectNavigation";
import Separator from "./component/Separator";
import { makeStyles } from "@mui/styles";

const AppBarView = () => {
    const [anchorEl, setAnchorEl] = useState(null);
    const [projectNavColor, setProjectNav] = useState(false);
    const { onLogoCLick, onStudyClick } = useAppBar();

    const useStyles = makeStyles((theme) => ({
        appBorder: {
            borderTop: `4px solid ${theme.hv.palette.accent.acce1}`
        },
        separator: {
            marginRight: "20px",
            marginLeft: "20px"
        }
    }));
    const classes = useStyles();
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
        setProjectNav(false);
    };

    const handleNavClick = () => {
        onLogoCLick();
        setProjectNav(true);
    }

    return (
        <>
            <HvHeader position="relative" className={classes.appBorder}>
                <HvHeaderBrand logo={<HitachiLogo />} onClick={onLogoCLick} />
                <div className={classes.separator}>
                    <Separator />
                </div>
                <HvButton
                    icon
                    onClick={handleNavClick}
                >
                    <HvBadge icon={<ProjectNavigation projectNavColor={projectNavColor} />} />
                </HvButton>
                <HvHeaderActions>
                    <HvButton
                        icon
                        disabled
                    >
                        <HvBadge icon={<People />} />
                    </HvButton>
                    <HvButton
                        icon
                        onClick={onStudyClick}
                    >
                        <HvBadge icon={<StudyLogo />} />
                    </HvButton>
                    <HvButton
                        icon
                        disabled
                    >
                        <HvBadge icon={<Settings />} />
                    </HvButton>
                    <HvButton
                        icon
                        disabled
                    >
                        <HvBadge count={1} icon={<Alert />} />

                    </HvButton>
                    <HvButton
                        icon
                        overrideIconColors={false}
                        onClick={handleClick}
                    >
                        <HvAvatar id="image" alt="" src={"https://www.gravatar.com/avatar/205e460b479e2e5b48aec07710c08d50"} size="SM" style={{ width: 32, borderRadius: 50 }} />
                    </HvButton>
                </HvHeaderActions>
            </HvHeader>
            <ProfilePopup anchorEl={anchorEl} setAnchorEl={setAnchorEl} />
        </>
    );
};

// Prop Type and Default props are must for all the components going to be implemented in Gridstar

AppBarView.propTypes = {
    /**
     * Project's name
     */
    projectName: PropTypes.string.isRequired,
    /**
     * Project's type
     */
    projectType: PropTypes.string.isRequired,

}

AppBarView.defaultProps = {
    projectName: "AppBar",
    projectType: "Draft",
}


export default AppBarView;


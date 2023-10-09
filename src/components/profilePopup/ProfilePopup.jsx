import { HvButton, HvTypography } from "@hitachivantara/uikit-react-core";
import MenuItem from "@mui/material/MenuItem";
import { makeStyles } from "@mui/styles";
import Divider from "@mui/material/Divider";
import { LogOut } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { flexbox } from "@mui/system";
import { useTheme } from "@mui/styles";
import Popper from "@mui/material/Popper";
import Paper from "@mui/material/Paper";
import ClickAwayListener from "@mui/material/ClickAwayListener";
import MenuList from "@mui/material/MenuList";

import ProfilePic from "../profilePic/ProfilePic";
import { ESCAPE } from "core/constants";

const ProfilePopup = (props) => {
  const theme = useTheme();
  const open = Boolean(props.anchorEl);
  const { t } = useTranslation();

  const useStyles = makeStyles((theme) => ({
    row1: {
      height: "80px",
    },
    row3: {
      display: flexbox,
      flexDirection: "row-reverse",
      "&:hover": {
        background: "none",
      },
    },
    logout: {
      padding: "5px",
      borderRadius: "2px",
      border: "none",
      "&:hover": {
        border: "0",
      },
    },
    fontStyle: {
      fontSize: "small",
    },
    popperProfile: {
      paddingTop: "48px",
      right: "16px",
      left: "auto !important",
      zIndex: 9999
    },
    profilePaper: {
      width: "400px",
      boxShadow: "0 2px 12px rgb(65 65 65 / 30%)",
    },
    userInfoDetails: {
      paddingLeft: "10px",
    },
  }));
  const classes = useStyles();
  const handleClose = () => {
    props.setAnchorEl(null);
  };
  const keydownHandler = (event) => {
    if (event.key === ESCAPE) {
      handleClose();
    }
  };
  return (
    <Popper
      anchorEl={props.anchorEl}
      id="account-popper"
      open={open}
      transition
      className={classes.popperProfile}
      onKeyDown={(e) => {
        keydownHandler(e);
      }}
    >
      <Paper className={classes.profilePaper}>
        <ClickAwayListener onClickAway={handleClose}>
          <MenuList autoFocusItem={open} id="account-menuList">
            <MenuItem className={classes.row1}>
              <ProfilePic
                value={props.userInfo?.value}
                size="LG"
                bgColor={theme.hv.palette.base.base2}
              ></ProfilePic>
              <div className={classes.userInfoDetails}>
                <HvTypography variant="xsTitle">
                  {props.userInfo?.name}
                </HvTypography>
                <HvTypography
                  variant="normalText"
                  className={classes.fontStyle}
                >
                  {props.userInfo?.userName}
                </HvTypography>
              </div>
            </MenuItem>
            <Divider />
            <MenuItem className={classes.row3}>
              <HvButton
                icon
                startIcon={<LogOut />}
                category="secondary"
                className={classes.logout}
                onClick={props.onLogout}
              >
                {t("Signout")}
              </HvButton>
            </MenuItem>
          </MenuList>
        </ClickAwayListener>
      </Paper>
    </Popper>
  );
};
export default ProfilePopup;

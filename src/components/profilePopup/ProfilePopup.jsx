import { HvButton, HvTypography, HvDialog, HvDialogTitle } from "@hitachivantara/uikit-react-core";
import MenuItem from "@mui/material/MenuItem";
import { makeStyles } from "@mui/styles";
import Divider from "@mui/material/Divider";
import { LogOut, Debug, Instructor, OpenBook } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { useTheme } from "@mui/styles";
import Paper from "@mui/material/Paper";

import ProfilePic from "../profilePic/ProfilePic";
import { AddSpace } from "@core/utilities/regex";
import useProfilePopup from './useProfilePopup';

const ProfilePopup = (props) => {
  const theme = useTheme();
  const open = Boolean(props.anchorEl);
  const { t } = useTranslation();
  const { 
    handleClose,
    keydownHandler,
    openReportIssueWindow,
    openAccessWindow,
    openDocumentationWindow
  } = useProfilePopup(props);

  const useStyles = makeStyles((theme) => ({
    row1: {
      height: 214,
      display: "grid",
      placeItems: "center",
      paddingTop: 0,
      "& .root:hover": {
        backgroundColor: "none !important",
      },
    },
    row3: {
      display: "flexbox",
      flexDirection: "row-reverse",
      padding: 16,
      "&:hover": {
        background: "none",
      },
    },
    logout: {
      padding: "0px 10px 0px 0px",
      borderRadius: "2px",
      width: 98,
      height: 32,
      border: `1px solid ${theme.hv.palette.accent.acce1}`,
      "&:hover": {
        border: `1px solid ${theme.hv.palette.accent.acce1}`,
      },
      "& .HvButton-startIcon": {
        marginLeft: 0,
      },
    },
    fontStyle: {
      fontSize: "small",
      paddingTop: 8,
      lineHeight: "21px",
      letterSpacing: "0.36px",
    },
    popperProfile: {
      right: -23,
      left: "auto !important",
      zIndex: 9999,
      top: 15,
      height: "fit-content",
      "& .HvDialog-background": {
        background: "none",
      },
      "& .HvDialogTitle-root": {
        height: 64,
        padding: 16,
      },
      "& .HvDialog-closeButton": {
        top: 16,
        right: 16,
      },
    },
    profilePaper: {
      width: "400px",
      display: "grid",
      placeItems: "center",
      paddingBottom: 16,
    },
    userInfoDetails: {
      paddingLeft: "10px",
      display: "grid",
      placeItems: "center",
      paddingTop: 8,
    },
    role: {
      color: theme.hv.palette.atmosphere.atmo1,
      backgroundColor: theme.hv.palette.semantic.sema16,
      textAlign: "center",
      lineHeight: "21px",
      fontWeight: 600,
      borderRadius: 2,
      fontSize: 14,
      paddingRight: 4,
      paddingLeft: 4,
    },
    userRole: {
      paddingTop: 20,
      display: "flex",
      flexWrap: "wrap",
      gap: 8,
    },
    menuListStyle: {
      "& .MuiButtonBase-root-MuiMenuItem-root:hover": {
        backgroundColor: "none",
      },
    },
    profileStyleContaner: {
      paddingTop: "30px",
      paddingBottom: "29px",
    },
    menuStyle: {
      padding: 0,
    },
    userActions: {
      display: "grid",
      justifySelf: "start",
      padding: "30px 0 0 20px",
    },
    reportIssues: {
      justifySelf: "flex-start",
    },
    documentation: {
      justifySelf: "flex-start",
    },
    notRole: {
      paddingTop: "30px",
      paddingBottom: "0px !important"
    }
  }));
  const classes = useStyles();

  const profileStyle = {width: '100px',height: '100px',fontSize: '3rem'}
  const roleData = sessionStorage.getItem("roles")

  return (
    <HvDialog
      anchorEl={props.anchorEl}
      id="account-popper"
      open={open}
      transition
      className={classes.popperProfile}
      onKeyDown={(e) => {
        keydownHandler(e);
      }}
      onClose={handleClose}
    >
    <HvDialogTitle />
      <Paper className={classes.profilePaper}>
          <div id="account-menuList"  className={classes.menuStyle}>
            <div id="row1" className={classes.row1} classes={{root: classes.menuListStyle}}>
             <div id="profileContaner" className={`${(roleData === null || roleData === "undefined" || roleData === undefined) ? classes.notRole : classes.profileStyleContaner}`}>
             <ProfilePic
                id="profile"
                customstyle={profileStyle}
                value={props.userInfo?.value}
                bgColor={theme.hv.palette.base.base2}
              ></ProfilePic>
             </div>
             {(roleData === null || roleData === "undefined" || roleData === undefined) ? "" : 
              <div id="userRole" className={classes.userRole}>
                { roleData.split(',').map((data,index) =>
                  <HvTypography id={"role" + index} key={index} className={classes.role}>{data.replace(AddSpace, '$1 $2')}</HvTypography>
                  )}
              </div>}
              <div id="userInfoDetails" className={classes.userInfoDetails}>
                <HvTypography id="userInfoName" variant="xsTitle">
                  {props.userInfo?.name}
                </HvTypography>
                <HvTypography
                  id="userName"
                  variant="normalText"
                  className={classes.fontStyle}
                >
                  {props.userInfo?.userName}
                </HvTypography>
              </div>
            </div>
          </div>

          <div className={classes.userActions}>
          <HvButton id="report-issue" className={classes.reportIssues} category="ghost" onClick={openReportIssueWindow} startIcon={<Debug />}>{t("ReportIssueText")}</HvButton>
          <HvButton id="change-access" category="ghost" onClick={openAccessWindow} startIcon={<Instructor />}>{t("ChangeAccessLevelText")}</HvButton>
          <HvButton id="documentation" className={classes.documentation} category="ghost" onClick={openDocumentationWindow} startIcon={<OpenBook />}>{t("DocumentationText")}</HvButton>
          </div>
      </Paper>
       <Divider />
            <MenuItem className={classes.row3}>
              <HvButton
              id="signoutBtn"
                icon
                startIcon={<LogOut />}
                category="secondary"
                className={classes.logout}
                onClick={props.onLogout}
              >
                {t("Signout")}
              </HvButton>
            </MenuItem>
    </HvDialog>
  );
};
export default ProfilePopup;

import React from "react";
import { ICONS } from "@assets/icons/icons";
import { HvButton, HvTypography, HvDialog, HvDialogTitle, theme } from "@hitachivantara/uikit-react-core";
import Divider from "@mui/material/Divider";
import { LogOut, Instructor, OpenBook } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import Paper from "@mui/material/Paper";

import ProfilePic from "../profilePic/ProfilePic";
import { AddSpace } from "@core/utilities/regex";
import useProfilePopup from './useProfilePopup';
import { css } from "@emotion/css";

const ProfilePopup = (props) => {
  const open = Boolean(props.anchorEl);
  const { t } = useTranslation();
  const { 
    handleClose,
    keydownHandler,
    openReportIssueWindow,
    openAccessWindow,
    openDocumentationWindow,
    openWhatsNewWindow,
    appRoles
  } = useProfilePopup(props);

  const styles = {
    row1: css({
      height: 214,
      display: "grid",
      placeItems: "center",
      paddingTop: 0,
      "& .root:hover": {
        backgroundColor: "none !important",
      },
    }),
    row3: css({
      display: "flex",
      justifyContent: 'flex-end',
      margin: '15px 10px'
    }),
    logout: css({
      padding: "0px 10px 0px 0px",
      borderRadius: "2px",
      width: 98,
      height: 32,
      border: `1px solid ${theme.colors.secondary}`,
      "&:hover": {
        border: `1px solid ${theme.colors.secondary}`,
      },
      "& .HvButton-startIcon": {
        marginLeft: 0,
      },
    }),
    fontStyle: css({
      fontSize: "small",
      paddingTop: 8,
      lineHeight: "21px",
      letterSpacing: "0.36px",
    }),
    popperProfile: css({
      right: -23,
      left: "auto !important",
      zIndex: 9999,
      top: 15,
      height: "fit-content",
      "& .HvDialog-background": {
        background: "none",
      },
      "& .MuiDialogTitle-root": {
        padding: "32px 20px",
      },
      "& .HvDialog-closeButton": {
        top: 16,
        right: 16,
      },
    }),
    profilePaper: css({
      width: "400px",
      display: "grid",
      placeItems: "center",
      paddingBottom: 16,
      boxShadow:"none"
    }),
    userInfoDetails: css({
      paddingLeft: "10px",
      display: "grid",
      placeItems: "center",
      paddingTop: 8,
    }),
    role: css({
      color: theme.colors.atmo1,
      backgroundColor: theme.colors.sema16,
      textAlign: "center",
      lineHeight: "21px",
      fontWeight: 600,
      borderRadius: 2,
      fontSize: 14,
      paddingRight: 4,
      paddingLeft: 4,
    }),
    userRole: css({
      paddingTop: 20,
      display: "flex",
      flexWrap: "wrap",
      gap: 8,
      justifyContent: "center"
    }),
    menuListStyle: css({
      "& .MuiButtonBase-root-MuiMenuItem-root:hover": {
        backgroundColor: "none",
      },
    }),
    profileStyleContaner: css({
      paddingTop: "30px",
      paddingBottom: "29px",
    }),
    menuStyle: css({
      padding: 0,
    }),
    userActions: css({
      display: "grid",
      justifySelf: "start",
      padding: "30px 0 0 20px",
    }),
    actions: css({
      justifySelf: "flex-start",
    }),
    notRole: css({
      paddingTop: "30px",
      paddingBottom: "0px !important"
    })
  };
  const classes = styles;

  const profileStyle = {width: '100px',height: '100px',fontSize: '3rem'}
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
             <div id="profileContaner" className={`${(appRoles === null || appRoles === "undefined" || appRoles === undefined) ? classes.notRole : classes.profileStyleContaner}`}>
             <ProfilePic
                id="profile"
                customstyle={profileStyle}
                value={props.userInfo?.value}
                size={"240x240"}
                bgColor={theme.colors.base2}
              ></ProfilePic>
             </div>
             {(appRoles === null || appRoles === "undefined" || appRoles === undefined) ? "" : 
              <div id="userRole" className={classes.userRole}>
                { appRoles.split(',').map((data,index) =>
                  <HvTypography id={"role" + index} key={index} className={classes.role}>{data.replace(AddSpace, '$1 $2')}</HvTypography>
                  )}
              </div>}
              <div id="userInfoDetails" className={classes.userInfoDetails}>
                <HvTypography id="userInfoName" variant="title3">
                  {props.userInfo?.name}
                </HvTypography>
                <HvTypography
                  id="userName"
                  variant="body"
                  className={classes.fontStyle}
                >
                  {props.userInfo?.userName}
                </HvTypography>
              </div>
            </div>
          </div>

        <div className={classes.userActions}>
          <HvButton id="report-issue" className={classes.actions} variant="secondaryGhost" onClick={openReportIssueWindow} startIcon={<img alt="feedback-icon" src={ICONS.FEEDBACK} />}>{t("ProfilePopup.ReportIssueText")}</HvButton>
          <HvButton id="change-access" className={classes.actions} variant="secondaryGhost" onClick={openAccessWindow} startIcon={<Instructor />}>{t("ProfilePopup.ChangeAccessLevelText")}</HvButton>
          <HvButton id="documentation" className={classes.actions} variant="secondaryGhost" onClick={openDocumentationWindow} startIcon={<OpenBook />}>{t("ProfilePopup.DocumentationText")}</HvButton>
          <HvButton id="whats-new" className={classes.actions} variant="secondaryGhost" onClick={openWhatsNewWindow} startIcon={<img alt="announce-icon" src={ICONS.ANNOUNCE} />}>{t("ProfilePopup.WhatsNew")}</HvButton>
        </div>
      </Paper>
       <Divider />
            <div className={classes.row3}>
              <HvButton
              id="signoutBtn"
                icon
                startIcon={<LogOut />}
                variant="secondarySubtle"
                className={classes.logout}
                onClick={props.onLogout}
              >
                {t("ProfilePopup.Signout")}
              </HvButton>
            </div>
    </HvDialog>
  );
};
export default React.memo(ProfilePopup);

import { People, Alert, Settings } from "@hitachivantara/uikit-react-icons";
import {
  HvHeader,
  HvButton,
  HvBadge,
  HvStack,
  HvHeaderActions,
  HvAvatar,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import useAppBar from "./useAppBar";
import ProfilePopup from "../profilePopup/ProfilePopup";
import StudyLogo from "./component/StudyLogo";
import HitachiLogo from "./component/HitachiLogo";
import ProjectNavigation from "./component/ProjectNavigation";
import Separator from "./component/Separator";
import { makeStyles } from "@mui/styles";
import ProfilePic from "../profilePic/ProfilePic";
import SnackBarView from "../snackBar/SnackBarView";
import { defaultAppStyles } from "./../../core/themes/defaultAppStyles";

const AppBarView = () => {
  const {
    variant,
    snackMessage,
    openSnack,
    handleSnackClose,
    anchorEl,
    getProjectName,
    isWorkspacePage,
    projectNavColor,
    onHome,
    onStudy,
    onProfile,
    onLogout,
    setAnchorEl,
    onRoleNavigate,
    userInfo,
    projectDetail,
  } = useAppBar();
  const useStyles = makeStyles((theme) => ({
    appBorder: {
      borderTop: `4px solid ${theme.hv.palette.accent.acce1}`,
      "& .HvHeader-header": {
        padding: "0px 10px",
      },
    },
    separator: {
      marginRight: "20px",
      marginLeft: "20px",
    },
    noBoxShadow: {
      boxShadow: "none",
    },
    gridStarIcon: {
      padding: "0px 10px 0px 0px",
    },
    disabledStudy: {
      opacity: "0.4",
    },
    avatarIcon: {
      opacity: 1,
      pointerEvents: 1,
    },
    avatarTextStyles: {
      color: theme.hv.palette.base.base1,
      fontSize: "9px",
    },
    projectNameText: {
      fontSize: "12px",
      lineHeight: "18px",
      fontWeight: "600",
      color: theme.hv.palette.accent.acce2,
      padding: "10px 0 0 8px",
    },
    projectDetails: {
      display: "flex",
      flexDirection: "row",
      gap: 0,
      background: theme.hv.palette.accent.acce5,
      marginLeft: "20px",
      padding: "0 10px",
    },
    homeWrapper: {
      width: "42px",
      height: "32px",
    },
    homeWrapperBackground: {
      background: theme.hv.palette.accent.acce5,
      "&:hover": {
        background: theme.hv.palette.accent.acce5,
      },
    },
    homeIconsHover: {
      "&:hover": {
        background: theme.hv.palette.atmosphere.atmos,
      },
    },
  }));
  const classes = useStyles();
  const appStyles = defaultAppStyles();

  return (
    <>
      <HvHeader
        position="fixed"
        className={classes.appBorder}
        classes={{
          header: classes.noBoxShadow,
        }}
      >
        <HvButton
          id="gridStarLogoBtn"
          category="ghost"
          className={classes.gridStarIcon}
        >
          <HvBadge icon={<HitachiLogo />} onClick={onHome} />
        </HvButton>
        <div className={classes.separator}>
          <Separator />
        </div>
        <HvButton
          id="gridStarHomeBtn"
          className={[
            classes.homeWrapper,
            isWorkspacePage
              ? classes.homeIconsHover
              : classes.homeWrapperBackground,
          ]}
          icon
          onClick={onHome}
        >
          <HvBadge
            icon={
              <ProjectNavigation
                projectNavColor={projectNavColor}
                isWorkspacePage={isWorkspacePage}
              />
            }
          />
        </HvButton>
        {isWorkspacePage && projectDetail ? (
          <HvStack className={classes.projectDetails}>
            <HvAvatar
              className={classes.avatarIcon}
              size="SM"
              backgroundColor="acce2"
            >
              <HvTypography
                variant="highlightText"
                className={classes.avatarTextStyles}
              >
                {`${projectDetail?.short_name?.toUpperCase()}`}
              </HvTypography>
            </HvAvatar>
            <div className={classes.projectNameText}>
              {projectDetail?.project_name}
            </div>
          </HvStack>
        ) : null}

        <HvHeaderActions>
          <HvButton
            icon
            onClick={onRoleNavigate}
            disabled
            className={appStyles.hidingDom}
          >
            <HvBadge icon={<People />} />
          </HvButton>
          <HvButton
            icon
            onClick={onStudy}
            disabled
            className={[classes.disabledStudy, appStyles.hidingDom]}
          >
            <HvBadge icon={<StudyLogo />} />
          </HvButton>
          <HvButton icon disabled className={appStyles.hidingDom}>
            <HvBadge icon={<Settings />} />
          </HvButton>
          <HvButton icon disabled className={appStyles.hidingDom}>
            <HvBadge count={1} icon={<Alert />} />
          </HvButton>
          <HvButton icon overrideIconColors={false} onClick={onProfile}>
            <ProfilePic value={userInfo?.value}></ProfilePic>
          </HvButton>
        </HvHeaderActions>
        <SnackBarView
          openSnack={openSnack}
          handleSnackClose={handleSnackClose}
          snackMessage={snackMessage}
          variant={variant}
        />
      </HvHeader>
      <ProfilePopup
        onLogout={onLogout}
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        userInfo={userInfo}
      />
    </>
  );
};

export default AppBarView;

import { People, Alert, Settings, Info } from "@hitachivantara/uikit-react-icons";
import {
  HvHeader,
  HvButton,
  HvBadge,
  HvStack,
  HvHeaderActions
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import useAppBar from "./useAppBar";
import ProfilePopup from "../profilePopup/ProfilePopup";
import StudyLogo from "./component/StudyLogo";
import HitachiLogo from "./component/HitachiLogo";
import ProjectNavigation from "./component/ProjectNavigation";
import ProfilePic from "../profilePic/ProfilePic";
import SnackBarView from "../snackBar/SnackBarView";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import { ERROR_CODE_NO_ACCESS, BANNER_VARIENT_MAP, INFO_TYPE, URL_PROJECT } from "@core/constants"
import BannerContent from "@hitachivantara/uikit-react-core/dist/Banner/BannerContent";

const AppBarView = () => {
  const {
    anchorEl,
    isWorkspacePage,
    projectNavColor,
    onHome,
    onStudy,
    onProfile,
    onLogout,
    setAnchorEl,
    onRoleNavigate,
    userInfo,
    openCloseConfirmationDialog,
    setOpenCloseConfirmationDialog,
    redirectToLogout,
    projectInfo,
    updatedBannerDetails
  } = useAppBar();
  const useStyles = makeStyles((theme) => ({
    appBorder: {
      borderTop: "none",
      "& .HvHeader-header": {
        padding: "0px 10px",
      },
    },
    noBoxShadow: {
      boxShadow: "none",
    },
    gridStarIcon: {
      padding: "0px",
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
      padding: 6,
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
      marginLeft: '4px',
      "&:hover": {
        background: theme.hv.palette.accent.acce5,
      },
    },
    homeIconsHover: {
      "&:hover": {
        background: theme.hv.palette.atmosphere.atmos,
      },
    },
    variantTestStyle: {
      "& .HvTypography-normalText": {
        lineHeight: "21px !important"
      }
    },
    BannerContentStyle: {
      display: "flex",
      float: "left",
      width: "100%",
      "& .HvBannerContent-baseVariant": {
        height: "48px !important"
      },
      "& .HvActionContainer-actionContainer": {
        height: "32px",
        display: "none"
      },
      "& .HvMessageContainer-message": {
        maxWidth: "100%",
        wordBreak: "break-word",
        overflow: "unset",
        padding: "13px 0px"
      },
      "& .HvBannerContent-message": {
        padding: "0px 8px"
      },
      "& .HvBannerContent-outContainer": {
        float: "left"
      }
    },
  }));
  const classes = useStyles();
  const appStyles = defaultAppStyles();
  const { t } = useTranslation();
  const homePage = window.location.pathname === URL_PROJECT;
  return (
    <>
      {homePage && updatedBannerDetails?.is_active && <div className={classes.BannerContentStyle}>
        <BannerContent
          classes={{ root: classes.variantTestStyle }}
          customIcon={updatedBannerDetails?.banner_type === INFO_TYPE ? <Info /> : ""}
          showIcon
          content={updatedBannerDetails?.banner_text}
          variant={BANNER_VARIENT_MAP[updatedBannerDetails?.banner_type] || updatedBannerDetails?.banner_type.toLowerCase()}
        />
      </div>}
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
          disabled={window.location.pathname === ERROR_CODE_NO_ACCESS}
        >
          <HvBadge icon={<HitachiLogo />} onClick={window.location.pathname !== ERROR_CODE_NO_ACCESS ? onHome : null} />
        </HvButton>
        {window.location.pathname !== ERROR_CODE_NO_ACCESS ? (
          <HvButton
            id="gridStarHomeBtn"
            className={`${classes.homeWrapper} ${isWorkspacePage ? classes.homeIconsHover : classes.homeWrapperBackground}`}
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
        ) : null}

        {isWorkspacePage && projectInfo ? (
          <HvStack className={classes.projectDetails}>
            <div className={classes.projectNameText}>
              {projectInfo?.projectName}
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
            className={`${classes.disabledStudy} ${appStyles.hidingDom}`}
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
        <SnackBarView />
      </HvHeader>
      <ProfilePopup
        onLogout={redirectToLogout}
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        userInfo={userInfo}
      />
      {openCloseConfirmationDialog && (
        <ConfirmationDialogView
          confirmationMsg={openCloseConfirmationDialog}
          setConfirmationMsg={setOpenCloseConfirmationDialog}
          onConfirmation={() => {
            onLogout();
          }}
          messageId={t("OnCancelConfimationMessage")}
        />
      )}
    </>
  );
};

export default AppBarView;

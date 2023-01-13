import { People, Alert, Settings } from "@hitachivantara/uikit-react-icons"
import { HvHeader, HvButton, HvBadge, HvHeaderBrand, HvHeaderActions, HvAvatar, HvContainer } from "@hitachivantara/uikit-react-core";
import useAppBar from "./useAppBar";
import ProfilePopup from "../profilePopup/ProfilePopup";
import StudyLogo from "./component/StudyLogo"
import HitachiLogo from "./component/HitachiLogo";
import ProjectNavigation from "./component/ProjectNavigation";
import Separator from "./component/Separator";
import { makeStyles } from "@mui/styles";

const AppBarView = () => {
  const { anchorEl, projectNavColor, onHome, onStudy, onProfile, onLogout, setAnchorEl, setProjectNav, onRoleNavigate, userInfo } = useAppBar();
  const useStyles = makeStyles((theme) => ({
    appBorder: {
      borderTop: `4px solid ${theme.hv.palette.accent.acce1}`,
      "& .HvHeader-header": {
        padding: "0px 10px"
      }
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
  }));
  const classes = useStyles();

  return (
    <>
      <HvHeader
        position="fixed"
        className={classes.appBorder}
        classes={{
          header: classes.noBoxShadow,
        }}
      >
        <HvButton category="ghost" className={classes.gridStarIcon}>
          <HvBadge icon={<HitachiLogo />} onClick={onHome} />
        </HvButton>
        <div className={classes.separator}>
          <Separator />
        </div>
        <HvButton icon onClick={onHome}>
          <HvBadge
            icon={<ProjectNavigation projectNavColor={projectNavColor} />}
          />
        </HvButton>
        <HvHeaderActions>
          <HvButton icon onClick={onRoleNavigate} disabled>
            <HvBadge icon={<People />}  />
          </HvButton>
          <HvButton icon onClick={onStudy} disabled>
            <HvBadge icon={<StudyLogo />} />
          </HvButton>
          <HvButton icon disabled>
            <HvBadge icon={<Settings />} />
          </HvButton>
          <HvButton icon disabled>
            <HvBadge count={1} icon={<Alert />} />
          </HvButton>
          <HvButton icon overrideIconColors={false} onClick={onProfile}>
            <HvAvatar
              id="image"
              alt=""
              src={
                userInfo?.image
              }
              size="SM"
              style={{ width: 32, borderRadius: 50 }}
            />
          </HvButton>
        </HvHeaderActions>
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


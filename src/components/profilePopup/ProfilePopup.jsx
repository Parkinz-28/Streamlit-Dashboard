import { HvButton, HvTypography } from "@hitachivantara/uikit-react-core";
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { makeStyles } from "@mui/styles";
import Divider from '@mui/material/Divider';
import { LogOut } from "@hitachivantara/uikit-react-icons"
import { useTranslation } from 'react-i18next';
import { flexbox } from "@mui/system";
import ProfilePic from "../profilePic/ProfilePic";
import { useTheme } from "@mui/styles";

const ProfilePopup = (props) => {
  const theme = useTheme();
  const open = Boolean(props.anchorEl);
  const { t } = useTranslation();
  const stylePopUp = {
    overflow: 'visible',
    width: "415px",
    height: "319px",
    filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
    mt: 1.5,
    '& .MuiAvatar-root': {
      width: 80,
      height: 80,
      ml: -0.5,
      mr: 1,
    },
    '&:before': {
      content: '""',
      display: 'block',
      position: 'absolute',
      top: 0,
      right: 14,
      width: 10,
      height: 10,
      bgcolor: 'background.paper',
      zIndex: 0,
    }
  }
  const useStyles = makeStyles((theme) => ({
    row1: {
      height: '80px',
    },
    row2: {
      height: '140px',
    },
    row3: {
      display: flexbox,
      flexDirection: 'row-reverse'
    },
    logout: {
      padding: "5px",
      borderRadius: "2px",
      border: "none",
    },
    fontStyle: {
      fontSize: 'small'
    }
  }));
  const classes = useStyles();
  const handleClose = () => {
    props.setAnchorEl(null);
  };
  return (
    <Menu
      anchorEl={props.anchorEl}
      id="account-menu"
      open={open}
      onClose={handleClose}
      onClick={handleClose}
      PaperProps={{
        elevation: 0,
        sx: stylePopUp,
      }}
      transformOrigin={{ horizontal: 'right', vertical: 'top' }}
      anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
    >
      <MenuItem className={classes.row1}>
        <ProfilePic value={props.userInfo?.value} size="LG" bgColor={theme.hv.palette.atmosphere.atmo3}></ProfilePic>
        <div>
          <HvTypography variant="xsTitle">{props.userInfo?.name}</HvTypography>
          <HvTypography variant="normalText" className={classes.fontStyle}>{props.userInfo?.userName}</HvTypography>
        </div>
      </MenuItem>
      <Divider />
      <MenuItem className={classes.row2}>
      </MenuItem>
      <MenuItem className={classes.row3}>
        <HvButton
          icon
          startIcon={<LogOut />}
          category="secondary"
          className={classes.logout}
          onClick={props.onLogout}
        >
          {t('Logout')}
        </HvButton>
      </MenuItem>
    </Menu>
  );
}
export default ProfilePopup;

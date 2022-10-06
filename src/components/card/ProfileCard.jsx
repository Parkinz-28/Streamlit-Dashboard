import { HvBadge, HvButton } from "@hitachivantara/uikit-react-core";
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Avatar from '@mui/material/Avatar';
import { makeStyles } from "@mui/styles";
import Divider from '@mui/material/Divider';
import { LogOut } from "@hitachivantara/uikit-react-icons"
import { useTranslation } from 'react-i18next';


const ProfileCard = (props) => {
  const open = Boolean(props.anchorEl);
  const { t } = useTranslation();
  const useStyles = makeStyles((theme) => ({
    logout: {
      background: "#F7F7F7",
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
        sx: {
          overflow: 'visible',
          filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
          mt: 1.5,
          '& .MuiAvatar-root': {
            width: 32,
            height: 32,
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
          },
        },
      }}
      transformOrigin={{ horizontal: 'right', vertical: 'top' }}
      anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
    >
      <MenuItem>
        <Avatar /> {t('Profile')}
      </MenuItem>
      <Divider />
      <MenuItem>
        <HvButton
          icon
          className={classes.logout}
        >
          <HvBadge icon={<LogOut />} />{t('Logout')}
        </HvButton>
      </MenuItem>
    </Menu>
  );
}
export default ProfileCard;

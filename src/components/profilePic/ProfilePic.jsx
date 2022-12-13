import { HvAvatar, HvLoading } from "@hitachivantara/uikit-react-core";
import useProfilePic from "./useProfilePic"
import { makeStyles, useTheme } from "@mui/styles";

const useStyles = makeStyles((theme) => ({
  // Added width and height to match HvAvatar
  loaderWrapper: {
    width: "40px",
    height: "40px"
  }
}));

const ProfilePic = (props) => {
  const classes = useStyles();
  const { image, loading } = useProfilePic(props);

  const getStatusIcon = (props) => {
    const origin_name_char = props["given_name"]?.charAt(0).toUpperCase();
    const last_name_char = props["family_name"]?.charAt(0).toUpperCase();
    return (origin_name_char + last_name_char)
  };
  return (
    <>
      {!loading ? image ? <HvAvatar src={image} size="SM" /> :
        <HvAvatar backgroundColor="acce1" size="SM">
          {getStatusIcon(props.value)}
        </HvAvatar> : <HvLoading small className={classes.loaderWrapper}/>}
    </>
  );
};

export default ProfilePic;
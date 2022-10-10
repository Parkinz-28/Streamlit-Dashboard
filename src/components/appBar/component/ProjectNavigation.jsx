import { makeStyles } from "@mui/styles";
const ProjectNavigation = (props) => {
  let useStyles = makeStyles((theme) => ({
    fillColor: {
      fill: theme.hv.palette.accent.acce1,
      stroke: theme.hv.palette.accent.acce1,
    }
  }));
  if (props.projectNavColor) {
    useStyles = makeStyles((theme) => ({
      fillColor: {
        fill: theme.hv.palette.accent.acce2,
        stroke: theme.hv.palette.accent.acce2,
      }
    }));
  }
  const classes = useStyles();
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="3.5" cy="3.5" r="3" className={classes.fillColor} />
      <circle cx="3.5" cy="12.5" r="3" className={classes.fillColor} />
      <circle cx="12.5" cy="3.5" r="3" className={classes.fillColor} />
      <circle cx="12.5" cy="12.5" r="3" className={classes.fillColor} />
    </svg>
  );
};

export default ProjectNavigation;

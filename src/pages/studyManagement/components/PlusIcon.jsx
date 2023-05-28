import { makeStyles } from "@mui/styles";
const PlusIcon = () => {
  let useStyles = makeStyles((theme) => ({
    strokeColor: {
      stroke: theme.hv.palette.accent.acce1,
    },
  }));
  const classes = useStyles();
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="4.49976"
        y="4.5"
        width="23"
        height="23"
        rx="11.5"
        className={classes.strokeColor}
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M15.5 15.5001L15.5 10.3433H16.5L16.5 15.5001L21.6569 15.5001L21.6569 16.5001L16.5 16.5001L16.5 21.657H15.5L15.5 16.5001L10.3431 16.5001L10.3431 15.5001L15.5 15.5001Z"
        className={classes.strokeColor}
        fill="#414141"
      />
    </svg>
  );
};

export default PlusIcon;

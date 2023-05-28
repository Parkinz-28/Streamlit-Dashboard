import { makeStyles } from "@mui/styles";
import { useTheme } from "@mui/styles";

const ProjectNavigation = (props) => {
  const theme = useTheme();
  var color = props.isWorkspacePage
    ? theme.hv.palette.accent.acce1
    : theme.hv.palette.accent.acce2;
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M16 6L8 0L0 6V16H16V6ZM15 15H8.5V11H7.5V15H1V6.5L8 1.30005L15 6.5V15Z"
        fill={color}
      />
    </svg>
  );
};

export default ProjectNavigation;

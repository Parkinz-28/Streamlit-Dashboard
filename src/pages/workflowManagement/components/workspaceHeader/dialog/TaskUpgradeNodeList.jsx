import { HvListContainer, HvListItem, HvTypography, HvCheckBox } from "@hitachivantara/uikit-react-core";
import useTaskUpgradeNodeList from "./useTaskUpgradeNodeList";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons.js";
import { makeStyles } from "@mui/styles";

const useStyles = makeStyles((theme) => ({
    alignListElement: {
        backgroundColor: theme.hv.palette.atmosphere.atmo2,
        borderRadius: 4,
        padding: 4,
        marginBottom: 10,
        "& .HvListItem-root": {
          marginBottom: 0,
        },
      },
      alignListSubElement: {
        display: "flex",
        alignItems: "center",
        marginBottom: 0,
        gap: 5,
      },  
}))
const TaskUpgradeNodeList = (props) => {
  const {handleCheckBoxClick} = useTaskUpgradeNodeList(props);
  const { t } = useTranslation();
  const styling = useStyles();

  return (
    <HvListContainer>
      {props?.tasks.map((task) => (
        <div key={task?.id} className={styling.alignListElement}>
          <HvListItem disableGutters>
            <div className={styling.alignListSubElement}>
              <HvCheckBox
                checked={task?.checked}
                onClick={(event) => {
                  handleCheckBoxClick(event, task);
                }}
              />
              <img alt="" src={ICONS.COMPUTINGTASK} />
              <HvTypography>{task?.name}</HvTypography>
              <HvTypography
                variant="highlightText"
                className={styling.releaseNotes}
              >
                {t("ReleaseNote")}
              </HvTypography>
            </div>
          </HvListItem>
          <HvTypography variant="vizTextDisabled">{`${task?.time} . ${
            task?.instances
          } ${t("TaskInstances")}`}</HvTypography>
        </div>
      ))}
    </HvListContainer>
  );
};
export default TaskUpgradeNodeList;

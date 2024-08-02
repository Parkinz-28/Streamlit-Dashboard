import {
  HvCheckBox,
  HvDialog,
  HvDialogContent,
  HvDialogTitle,
  HvTypography,
  HvButton,
  HvDialogActions,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons.js";
import Divider from "@mui/material/Divider";
import { makeStyles } from "@mui/styles";
import useTaskUpgrade from "./useTaskUpgrade";
import TaskUpgradeNodeList from "./TaskUpgradeNodeList";

const useStyles = makeStyles((theme) => ({
  taskUpgradMsgStyle: {
    padding: 10,
  },
  totalListInfo: {
    paddingBottom: 5,
  },
  alignListSubElement: {
    display: "flex",
    alignItems: "center",
    marginBottom: 0,
    gap: 5,
  },
  releaseNotes: {
    "&:last-child": {
      marginLeft: "auto",
      paddingRight: 10,
    },
  },
}));

const TaskUpgrade = (props) => {
  const {
    count,
    tasks,
    handleCloseTaskUpgrade,
    handleUpgradeBtnClick,
    handleAllCheck,
    selectAllTaskChkBox,
    setSelectAllTaskChkBox,
    setTasks,
    openTaskUpgradeDialog
  } = useTaskUpgrade(props);
 
  const { t } = useTranslation();
  const styling = useStyles();
  return (
    <HvDialog
      disableBackdropClick
      id="taskUpgradeDialog"
      open={openTaskUpgradeDialog}
      onClose={handleCloseTaskUpgrade}
    >
      <HvDialogTitle customIcon={<img alt="" src={ICONS.TASK_UPGRAD}></img>}>
        <HvTypography variant="xxsTitle">{t("TaskUpgrade")}</HvTypography>
      </HvDialogTitle>
      <Divider />
      <HvDialogContent>
        <HvTypography className={styling.taskUpgradMsgStyle}>
          {t("TaskUpgradeMsg")}
        </HvTypography>
        <HvCheckBox
          indeterminate={!selectAllTaskChkBox && count !== 0}
          label={`${t("All")} (${count})`}
          className={styling.totalListInfo}
          checked={selectAllTaskChkBox}
          onClick={handleAllCheck}
        ></HvCheckBox>
        <TaskUpgradeNodeList tasks= {tasks} setSelectAllTaskChkBox={setSelectAllTaskChkBox} setTasks={setTasks} count={count}/>
      </HvDialogContent>
      <HvDialogActions>
        <HvButton id="cancel" category="ghost" onClick={handleCloseTaskUpgrade}>
          {t("Cancel")}
        </HvButton>
        <HvButton
          id="upgrade"
          category="primary"
          onClick={handleUpgradeBtnClick}
        >
          {`${t("Upgrade")} (${count})`}
        </HvButton>
      </HvDialogActions>
    </HvDialog>
  );
};

export default TaskUpgrade;

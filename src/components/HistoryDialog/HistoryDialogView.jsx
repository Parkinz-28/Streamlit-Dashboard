import React from "react";
import {
  HvDialog, HvDialogTitle
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import useHistoryDialogView from "./useHistoryDialog";
import ProjectHistoryView from "./components/ProjectHistoryView";
import CanvasHistoryView from "./components/CanvasHistoryView";
import TaskInstanceHistoryView from "./components/TaskInstanceHistoryView";

const useStyles = makeStyles((theme) => ({
  dialogPopUp: {
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "500px",
      height: "600px",
    }
  },
  dialogTitle: {
    paddingTop: "20px",
    borderBottom: "2px solid #F0F0F0"
  }
}));

const HistoryDialogView = (props) => {
  const {
    closeHistoryViewDialog
  } = useHistoryDialogView(props);
  const styling = useStyles();
  const { t } = useTranslation();
  return (
    <>
      <HvDialog
        open={props?.openProjectHistoryDialog || props?.openVersionHistoryDialog || props?.openTaskHistoryDialog}
        className={styling.dialogPopUp}
        onClose={closeHistoryViewDialog}
      >
        {props.openProjectHistoryDialog && (
          <>
            <HvDialogTitle customIcon={<img alt='' src={ICONS.HISTORY} />} className={styling.dialogTitle}> {t("ProjectHistoryLabel")}</HvDialogTitle>
            <ProjectHistoryView />
          </>
        )}
        {props.openVersionHistoryDialog && (
          <>
            <HvDialogTitle customIcon={<img alt='' src={ICONS.HISTORY} />} className={styling.dialogTitle}> {t("VersionHistoryLabel")}</HvDialogTitle>
            <CanvasHistoryView />
          </>
        )}
        {props.openTaskHistoryDialog && (
          <>
            <HvDialogTitle customIcon={<img alt='' src={ICONS.HISTORY} />} className={styling.dialogTitle}> {t("TaskHistoryLabel")}</HvDialogTitle>
            <TaskInstanceHistoryView />
          </>
        )}
      </HvDialog>
    </>
  );
};

export default React.memo(HistoryDialogView);

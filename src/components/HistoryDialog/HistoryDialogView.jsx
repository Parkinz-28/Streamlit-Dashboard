import React from "react";
import {
  HvDialog, HvDialogTitle
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { ICONS } from "@assets/icons/icons";
import useHistoryDialog from "./useHistoryDialog";
import ProjectHistoryView from "./components/ProjectHistoryView";
import TaskHistoryView from "./components/TaskHistoryView";
import CanvasHistoryView from "./components/CanvasHistoryView";

const useStyles = makeStyles((theme) => ({
  dialogPopUp: {
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "500px",
      height: "80%"
    }
  },
  dialogTitle: {
    paddingTop: "20px",
    marginBottom: "16px",
    borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
  },
}));

const HistoryDialogView = (props) => {
  const { 
    historyTitle,
    openProjectHistory,
    openTaskHistoryView,
    openCanvasHistoryView,
    isOpenProjectHistoryDialog,
    closeHistoryViewDialog,
   } = useHistoryDialog(props);
  const styling = useStyles();

  return (
    <HvDialog
      id="HistoryDialog"
      open={isOpenProjectHistoryDialog}
      className={styling.dialogPopUp}
      onClose={() => {closeHistoryViewDialog()}}
    >
      {(isOpenProjectHistoryDialog) && (
        <>
          <HvDialogTitle
            id="HistoryTitle"
            customIcon={<img alt='' src={ICONS.HISTORY} />}
            className={styling.dialogTitle}
          >
            {historyTitle}
          </HvDialogTitle>
          {openProjectHistory && <ProjectHistoryView />}
          {openTaskHistoryView && <TaskHistoryView/>}
          {openCanvasHistoryView && <CanvasHistoryView />}
        </>
      )}
    </HvDialog >
  );
};

export default React.memo(HistoryDialogView);

import React from "react";
import {
  HvDialog, HvDialogTitle, HvTypography
} from "@hitachivantara/uikit-react-core";
import { styles } from './components/styles';
import { ICONS } from "@assets/icons/icons";
import useHistoryDialog from "./useHistoryDialog";
import ProjectHistoryView from "./components/ProjectHistoryView";
import TaskHistoryView from "./components/TaskHistoryView";
import CanvasHistoryView from "./components/CanvasHistoryView";

const HistoryDialogView = (props) => {
  const { 
    historyTitle,
    openProjectHistory,
    openTaskHistoryView,
    openCanvasHistoryView,
    isOpenProjectHistoryDialog,
    closeHistoryViewDialog,
   } = useHistoryDialog(props);
  const styling = styles;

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
            <HvTypography variant="label"> {historyTitle} </HvTypography> 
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

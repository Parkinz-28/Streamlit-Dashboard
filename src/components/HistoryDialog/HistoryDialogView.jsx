import React from "react";
import {
  HvDialog, HvDialogTitle
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { ICONS } from "@assets/icons/icons";
import useHistoryDialogView from "./useHistoryDialog";
import ProjectHistoryView from "./components/ProjectHistoryView";
import TaskHistoryView from "./components/TaskHistoryView";
import CanvasHistoryView from "./components/CanvasHistoryView";
import PropTypes from "prop-types";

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
  }
}));

const HistoryDialogView = (props) => {
  const {
    closeHistoryViewDialog
  } = useHistoryDialogView(props);
  const styling = useStyles();
  return (
      <HvDialog
        id="HistoryDialog"
        open={props?.openHistoryDialog || props?.openHistoryDialogView}
        className={styling.dialogPopUp}
        onClose={closeHistoryViewDialog}
      >
        {(props?.openHistoryDialog || props?.openHistoryDialogView) && (
          <>
            <HvDialogTitle
              id="HistoryTitle"
              customIcon={<img alt='' src={ICONS.HISTORY} />}
              className={styling.dialogTitle}
            >
              {props?.title}
            </HvDialogTitle>
            {props?.openProjectHistory &&
              <ProjectHistoryView
                auditResponse={props?.auditResponse}
                auditData={props?.auditData}
                auditInitialData={props?.auditInitialData}
                auditLastSeen={props?.auditLastSeen}
                isEditClicked={props?.isEditClicked}
              /> 
            }
            {props?.openTaskHistoryView &&
              <TaskHistoryView
                taskData={props?.taskData}
                taskInitialData={props?.taskInitialData}
                taskLastSeen={props?.taskLastSeen}
                taskResponse={props?.taskResponse}
                taskComponentName = {props?.taskComponentName ? props?.taskComponentName : ""}
                isEditClicked={props?.isEditClicked}
              /> 
            }
            {props?.openCanvasHistoryView &&
              <CanvasHistoryView
                canvasData={props?.canvasData}
                canvasInitialData={props?.canvasInitialData}
                canvasLastSeen={props?.canvasLastSeen}
                canvasResponse={props?.canvasResponse}
              />
            }
          </>
        )}
      </HvDialog >
  );
};

HistoryDialogView.propTypes = {
  openHistoryDialog: PropTypes.bool,
  openHistoryDialogView: PropTypes.bool,
  title: PropTypes.string,
  auditResponse: PropTypes.bool,
  auditData: PropTypes.object,
  auditInitialData: PropTypes.number,
  auditLastSeen: PropTypes.number,
  taskResponse: PropTypes.bool,
  taskData: PropTypes.object,
  taskLastSeen: PropTypes.number,
  taskInitialData: PropTypes.number,
  canvasData: PropTypes.object,
  canvasInitialData: PropTypes.number,
  canvasLastSeen: PropTypes.number,
  canvasResponse: PropTypes.bool,
  taskComponentName: PropTypes.string,
  openCanvasHistoryView: PropTypes.bool,
  openTaskHistoryView: PropTypes.bool,
  openProjectHistory: PropTypes.bool
};

export default HistoryDialogView;

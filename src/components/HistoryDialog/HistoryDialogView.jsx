import React from "react";
import {
  HvDialog, HvDialogTitle, HvTooltip, HvTypography, HvButton
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { ICONS } from "@assets/icons/icons";
import useHistoryDialogView from "./useHistoryDialog";
import ProjectHistoryView from "./components/ProjectHistoryView";
import TaskHistoryView from "./components/TaskHistoryView";
import CanvasHistoryView from "./components/CanvasHistoryView";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { Close } from "@hitachivantara/uikit-react-icons";

const useStyles = makeStyles((theme) => ({
  dialogPopUp: {
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "500px",
      height: "80%"
    },
    "& .MuiButtonBase-root": {
      display: "none"
    }
  },
  dialogTitle: {
    paddingTop: "20px",
    marginBottom: "16px",
    borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
  },
  customCloseButton: {
    margin: "20px 0px -52px 448px",
    display: "block !important"
  }
}));

const HistoryDialogView = (props) => {
  const {
    closeHistoryViewDialog
  } = useHistoryDialogView(props);
  const styling = useStyles();
  const { t } = useTranslation();
  return (
    <HvDialog
      id="HistoryDialog"
      open={props?.openHistoryDialog || props?.openHistoryDialogView}
      className={styling.dialogPopUp}
    >
      <HvTooltip
        placement="bottom"
        title={
          <HvTypography position="bottom">{t("Close")}</HvTypography>
        }
      >
        <HvButton
          id="close"
          onClick={() => {
            closeHistoryViewDialog();
          }}
          icon
          aria-label="Actions"
          className={styling.customCloseButton}
        >
          <Close />
        </HvButton>
      </HvTooltip>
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
            />
          }
          {props?.openTaskHistoryView &&
            <TaskHistoryView
              taskData={props?.taskData}
              taskInitialData={props?.taskInitialData}
              taskLastSeen={props?.taskLastSeen}
              taskResponse={props?.taskResponse}
              taskComponentName={props?.taskComponentName ? props?.taskComponentName : ""}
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

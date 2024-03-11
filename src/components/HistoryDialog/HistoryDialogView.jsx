import React from "react";
import {
  HvDialog, HvDialogTitle
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import useHistoryDialogView from "./useHistoryDialog";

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
    borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`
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
        open={props?.openHistoryDialog}
        className={styling.dialogPopUp}
        onClose={closeHistoryViewDialog}
      >
        {props?.openHistoryDialog && (
          <>
            <HvDialogTitle customIcon={<img alt='' src={ICONS.HISTORY} />} className={styling.dialogTitle}>{props?.title}</HvDialogTitle>
          </>
        )}
      </HvDialog>
    </>
  );
};

export default React.memo(HistoryDialogView);

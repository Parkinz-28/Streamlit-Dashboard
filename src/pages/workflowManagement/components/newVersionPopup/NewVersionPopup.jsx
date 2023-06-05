import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import useNewVersionPopup from "./useNewVersionPopup";
import { ICONS } from "../../../../assets/icons/icons";
import { makeStyles } from "@mui/styles";

const useStyles = makeStyles((theme) => ({
  emptyVersionBtnStyle: {
    border: `1px solid ${theme.hv.palette.accent.acce2}`,
    color: theme.hv.palette.accent.acce2,
  },
}));
const NewVersionPopup = (props) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const { handleClose, handleCreateVersion, workSpaceSliceInfo } =
    useNewVersionPopup(props);

  return (
    <HvDialog
      open={workSpaceSliceInfo?.showVersionPopup}
      onClose={handleClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
    >
      <HvDialogTitle
        id="alert-dialog-title"
        customIcon={<img src={ICONS.VERSION} />}
      >
        {t("newVersion")}
      </HvDialogTitle>
      <HvDialogContent>{t("newVersionMsg")}</HvDialogContent>
      <HvDialogActions>
        <HvButton category="ghost" onClick={handleClose}>
          {t("Cancel")}
        </HvButton>
        <HvButton
          className={classes.emptyVersionBtnStyle}
          onClick={() => {
            handleCreateVersion(true);
          }}
          variant="primarySubtle"
        >
          {t("emptyVersion")}
        </HvButton>
        <HvButton
          onClick={() => {
            handleCreateVersion(false);
          }}
        >
          {" "}
          {t("basedVersion")}{" "}
        </HvButton>
      </HvDialogActions>
    </HvDialog>
  );
};

export default NewVersionPopup;

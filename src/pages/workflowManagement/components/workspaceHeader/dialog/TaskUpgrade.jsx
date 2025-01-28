import {
  HvCheckBox,
  HvDialog,
  HvDialogContent,
  HvDialogTitle,
  HvTypography,
  HvButton,
  HvDialogActions,
  HvTooltip,
  HvGrid,
  HvWarningText,
  HvLoading
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons.js";
import useTaskUpgrade from "./useTaskUpgrade";
import TaskUpgradeNodeList from "./TaskUpgradeNodeList";
import { css } from "@emotion/css";
import { DISCONTINUE_TABLE, NEW_TABLE } from "@core/constants";
import PropTypes from "prop-types";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import { AccessData } from '@core/controlAccessIds';

const styles = {
  dialogPopUp: css({
    "& .HvDialog-paper": {
      width: "600px",
    },
  }),
  dialogTitle: css({
    height: "fit-content",
  }),
  dialogContent: css({
    padding: "0 16px 16px",
    margin: 0,
  }),
  totalListInfo: css({
    paddingBottom: 5,
  }),
  alignListSubElement: css({
    display: "flex",
    alignItems: "center",
    marginBottom: 0,
    gap: 5,
  }),
  releaseNotes: css({
    "&:last-child": {
      marginLeft: "auto",
      paddingRight: 10,
    },
  }),
  title: css({
    fontSize: 14,
    lineHeight: "21px",
    letterSpacing: 0.36,
  }),
  titleGroup: css({
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginBottom: 7,
  }),
  infoTooltip: css({
    width: 300,
  }),
  loaderStyle:css({
    height: "100px",
    justifyContent: "center",
    display: "flex"
  })
};

const TaskUpgrade = (props) => {
  const {
    checkedItemsCount,
    tasks,
    handleCloseTaskUpgrade,
    handleUpgradeBtnClick,
    handleAllCheck,
    handleCheckBoxClick,
    totalTaskLength,
    errorMessage
  } = useTaskUpgrade(props);

  const { t } = useTranslation();
  const styling = styles;
  const { getControlPermissionWithoutContextOutdated }=useControlPermissionService();
  const hasUpgradePermission  = getControlPermissionWithoutContextOutdated(AccessData.upgradeCanvasNodesBtn.accessId);

  return (
    <HvDialog
      disableBackdropClick
      id="taskUpgradeDialog"
      className={styling.dialogPopUp}
      open={props.open}
      onClose={handleCloseTaskUpgrade}
    >
      <HvDialogTitle
        customIcon={<img alt="" src={ICONS.TASK_UPGRAD}></img>}
        className={styling.dialogTitle}
      >
        <HvGrid
          item
          display="flex"
          flexDirection="row"
          alignItems="center"
          width="480px"
          minWidth="200px"
          justifyContent="space-between"
        >
          {t("TaskUpgrade.NodeUpgrade")}
          <HvTooltip
            title={t("TaskUpgrade.NodeUpgradeMsg")}
            classes={{ popper: styling.infoTooltip }}
          >
            <img alt="info" src={ICONS.INFO} />
          </HvTooltip>
        </HvGrid>
      </HvDialogTitle>
      <HvDialogContent className={styling.dialogContent} indentContent>
        {Object.keys(tasks).length > 0 ? (
          <>
            <HvCheckBox
              indeterminate={
                totalTaskLength !== checkedItemsCount && checkedItemsCount !== 0
              }
              label={`${t("Global.All")} (${checkedItemsCount})`}
              className={styling.totalListInfo}
              checked={
                totalTaskLength === checkedItemsCount && checkedItemsCount !== 0
              }
              onClick={handleAllCheck}
            ></HvCheckBox>
            {Object.entries(tasks).map(([key, value]) => {
              const totalInstances = value?.reduce((acc, item) => {
                return acc + item.count;
              }, 0);
              const discontinuedMessage =
                key === DISCONTINUE_TABLE ? t("TaskUpgrade.WillBeDeleted") : "";
              const titleMessage =
                key === NEW_TABLE ? t("TaskUpgrade.WillBeAdded") : discontinuedMessage;
              return (
                <>
                  <div className={styling.titleGroup}>
                    <HvTypography
                      variant="xsTitle"
                      className={styling.title}
                    >{`${key} (${totalInstances})`}</HvTypography>
                    <HvTypography>{titleMessage}</HvTypography>
                  </div>
                  <TaskUpgradeNodeList
                    tasks={value}
                    handleCheckBoxClick={handleCheckBoxClick}
                  />
                </>
              );
            })}
            <HvWarningText isVisible={errorMessage} disableBorder={true}>
              {t("TaskUpgrade.TaskUpgradeNodeSelectionErrorMessage")}
            </HvWarningText>
          </>
        ) : (
          <div className={styling.loaderStyle}>
            <HvLoading />
          </div>
        )}
      </HvDialogContent>
      <HvDialogActions>
        <HvButton
          id="cancel"
          variant="secondaryGhost"
          onClick={handleCloseTaskUpgrade}
        >
          {t("Buttons.Cancel")}
        </HvButton>
        <HvButton
          id="upgrade"
          variant="primary"
          onClick={handleUpgradeBtnClick}
          disabled={!hasUpgradePermission}
        >
          {t("Buttons.SubmitBtnLabel")}
        </HvButton>
      </HvDialogActions>
    </HvDialog>
  );
};
TaskUpgrade.propTypes = {
  open : PropTypes.bool
}
export default TaskUpgrade;

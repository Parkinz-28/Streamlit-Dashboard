import React from 'react';
import { useTranslation } from "react-i18next";
import {
  HvDialog,
  HvDialogActions,
  HvDialogTitle,
  HvTypography,
  HvDialogContent,
  HvButton,
  HvLoading
} from "@hitachivantara/uikit-react-core";
import { css } from '@emotion/css';
import { ICONS } from "@assets/icons/icons";
import useMinMaxDialog from "./useMinMaxDialog";
import PropTypes from "prop-types";
import { HvButtonWrapper } from '@core/controls/Wrappers';
import { AccessData } from '@core/controlAccessIds';
import SourcesSection from './components/SourcesSection';
import ParametersSection from './components/ParametersSection';
import { useSelector } from 'react-redux';

const styling = {
  dialogPopUp: css({
    "& .HvDialog-paper": {
      width: "100%",
      maxHeight: "100%",
      minWidth: "50%",
      borderRadius: "4px"
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
    },
  }),
  contentBox: css({
    marginTop: "0px",
    overflowY: "scroll",
    minHeight: '400px',
    maxHeight: '56vh'
  }),
  dialogTitle: css({
    flex: "none !important",
  }),
  parameterEmpty: css({
    fontSize: "10px",
    fontWeight: 700,
    lineHeight: "14px",
    color: "#CCCED0",
    letterSpacing: "0.36px",
  }),
  buttonsWrapper: css({
    display: "flex",
    width: "98%",
    height: "inherit",
    justifyContent: "center",
    marginRight: "10px",
    alignItems: "center",
    flexFlow: "column",
  }),
  loader: css({
    width: '100%',
    margin: '20px 0'
  })
};

const MinMaxDialogView = (props) => {
  const {
    onMinMaxCloseClick,
    selectedTaskType,
    handleTaskTypeChange,
    onTaskInstanceChange,
    selectedTaskInstances,
    onSubmit,
    handleSubmit,
    control,
    preventDefaultParameterDeselection,
    errors,
    updateSelectedParameterData,
    defaultParamsList,
    initallySelectedData,
    loading,
    markFormDirty
  } = useMinMaxDialog(props);

  const { t } = useTranslation();

  // possible sources are using to display "no compatible sources on canvas" message
  const possibleSources = useSelector((state) =>  state.workspaceStore?.canvas?.selectedNode?.possibleSources) ;

  return (
    <HvDialog
      disableBackdropClick
      id="MinMaxDialog"
      open={props.open}
      className={styling.dialogPopUp}
      onClose={onMinMaxCloseClick}
    >
      <HvDialogTitle
        id="min-max-title"
        className={styling.dialogTitle}
        customIcon={<img alt='' src={ICONS.PARAMETER_SMALL_ICON} />}
      >
        {t("MinMaxDialog.SelectParameters")}
      </HvDialogTitle>
      <form
        onSubmit={handleSubmit(onSubmit)}
        mode="onBlur"
        autoComplete="off"
      >
        <HvDialogContent className={styling.contentBox}>
          { loading && <HvLoading className={styling.loader}/> }
          {
            !loading && ((props.isEditParameterMode && initallySelectedData) || !props.isEditParameterMode) && (
              <>
                <SourcesSection
                  selectedTaskType={selectedTaskType}
                  selectedTaskInstances={selectedTaskInstances}
                  handleTaskTypeChange={handleTaskTypeChange}
                  onTaskInstanceChange={onTaskInstanceChange}
                  control={control}
                  errors={errors}
                  initiallySelectedTaskTypeName={initallySelectedData?.initiallySelectedTaskType}
                  initallySelectedTaskInstanceIds={initallySelectedData?.initallySelectedTaskInstanceIds}
                />
                {
                  // TO-DO: update the key to the task_id
                  selectedTaskInstances.length > 0 && !errors.taskInstances &&
                  <ParametersSection
                    key={`${selectedTaskInstances[0].mainTaskId};;${selectedTaskInstances[0].taskId}`}
                    taskInstances={selectedTaskInstances}
                    defaultParamsList={defaultParamsList}
                    preventDefaultParameterDeselection={preventDefaultParameterDeselection}
                    updateSelectedParameterData={updateSelectedParameterData}
                    error={errors.parameter?.message || ''}
                    initallySelectedParameters={initallySelectedData?.initallySelectedParameters}
                    markFormDirty={markFormDirty}
                  />
                }
                {
                  !selectedTaskInstances?.length &&
                  <div className={styling.buttonsWrapper} role="button" tabIndex={0}>
                    <img alt='' src={ICONS.PARAMETER_LARGE_ICON} />
                    <HvTypography
                      variant={"sectionTitle"}
                      component="p"
                      className={styling.parameterEmpty}
                    >
                      {possibleSources.length ? t("MinMaxDialog.AddSourcetoselectParameters") : t("Global.SourcesErrorMsg")}
                    </HvTypography>
                  </div>
                }
              </>
            )
          }
        </HvDialogContent>

        <HvDialogActions>
          <HvButton id="cancel" variant="secondaryGhost" onClick={onMinMaxCloseClick}>
            {t("Buttons.Cancel")}
          </HvButton>
          <HvButtonWrapper {...AccessData.selectParameters}
            id="Submit"
            variant="primary"
            type="submit"
            onClick={onSubmit}
          >
            {t("Buttons.SubmitBtnLabel")}
          </HvButtonWrapper>
        </HvDialogActions>
      </form>
    </HvDialog>
  );
};

MinMaxDialogView.propTypes = {
  open: PropTypes.bool,
  isEditParameterMode: PropTypes.bool,
};

export default React.memo(MinMaxDialogView);

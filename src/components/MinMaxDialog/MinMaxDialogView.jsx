import React from 'react';
import { useTranslation } from "react-i18next";
import {
  HvDialog,
  HvDialogActions,
  HvDialogTitle,
  HvTypography,
  HvDialogContent,
  HvButton,
  theme,
} from "@hitachivantara/uikit-react-core";
import { css } from '@emotion/css';
import { ICONS } from "@assets/icons/icons";
import useMinMaxDialog from "./useMinMaxDialog";
import PropTypes from "prop-types";
import { HvButtonWrapper } from '@core/controls/Wrappers';
import { AccessData } from '@core/controlAccessIds';
import SourcesSection from './components/SourcesSection';
import ParametersSection from './components/ParametersSection';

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
    maxHeight: '56vh',
    padding: '16px 0 0 0',
  }),
  dialogTitle: css({
    flex: "none !important",
    padding: "20px",
    borderBottom: `3px solid ${theme.colors.atmo2}`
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
    defaultParamsList
  } = useMinMaxDialog(props);

  const { t } = useTranslation();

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
        {t("SelectParameters")}
      </HvDialogTitle>
      <form
        onSubmit={handleSubmit(onSubmit)}
        mode="onBlur"
        autoComplete="off"
      >
        <HvDialogContent className={styling.contentBox}>
          {
            (
              <>
                <SourcesSection 
                  selectedTaskType={selectedTaskType}
                  handleTaskTypeChange={handleTaskTypeChange}
                  onTaskInstanceChange={onTaskInstanceChange}
                  control={control}
                  errors={errors}
                />
                {
                  selectedTaskInstances.length > 0 && !errors.taskInstances &&
                  <ParametersSection
                    key={`${selectedTaskInstances[0].mainTaskId};;${selectedTaskInstances[0].taskId}`}
                    taskInstances={selectedTaskInstances}
                    defaultParamsList={defaultParamsList}
                    preventDefaultParameterDeselection={preventDefaultParameterDeselection}
                    updateSelectedParameterData={updateSelectedParameterData}
                    error={errors.parameter?.message || ''}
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
                      {t("AddSourcetoselectParameters")}
                    </HvTypography>
                  </div>
                }
              </>
            )
          }

        </HvDialogContent>
        <HvDialogActions>
          <HvButton id="cancel" variant="secondaryGhost" onClick={onMinMaxCloseClick}>
            {t("Cancel")}
          </HvButton>
          <HvButtonWrapper {...AccessData.selectParameters}
            id="Submit"
            variant="primary"
            type="submit"
            onClick={onSubmit}
          >
            {t("SubmitBtnLabel")}
          </HvButtonWrapper>
        </HvDialogActions>
      </form>
    </HvDialog>
  );
};

MinMaxDialogView.propTypes = {
  open: PropTypes.bool
};

export default React.memo(MinMaxDialogView);

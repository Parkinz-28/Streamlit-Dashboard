import React from "react";
import {
  HvDialog,
  HvDialogActions,
  HvDialogContent,
  HvDialogTitle,
  HvTypography,
  HvLabel,
  HvTag,
  HvButton,
  HvTextArea,
  HvDropdown,
  theme
} from "@hitachivantara/uikit-react-core";
import { Next } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import useSelectStageDialog from "./useSelectStageDialog";
import { Controller } from "react-hook-form";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData } from "@core/controlAccessIds";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import { css } from "@emotion/css";

const SelectStageDialog = (props) => {
  const {
    handleCancelButton,
    projectInfo,
    allStagesData,
    handleSubmit,
    onSubmit,
    setValue,
    errors,
    selectedDropdownValue,
    handleSelection,
    control,
    parseStatus,
    parseStatusMessage,
    setIsDirty,
    publishedStudyData,
    setNoteValue
  } = useSelectStageDialog(props);

  const styles = {
    dialogPopUp: css({
      "& .HvDialogActions-root": {
        padding: 16,
      },
      "& .HvDialogContent-root": {
        padding: 16,
      },
      "& .HvDialog-paper": {
        borderRadius: 4,
        width: 600,
        minWidth: "15%",
        maxHeight: 560,
        minHeight: 370,
      },
      "& .HvDialog-closeButton": {
        minWidth: "auto ",
        marginTop: -4,
        marginRight: -4,
      },
    }),
    dialogTitle: css({
      "& .HvDialogTitle-textWithIcon": {
        marginLeft: 4,
      },
      padding: 16,
    }),
    dialogTitleImg: css({
      width: 32,
      height: 32,
    }),
    dialogContent: css({
      display: "grid",
      gap: 8,
    }),
    dialongContentBorder: css({
      padding: "0 16px 16px !important"
    }),
    dialogActionsBorder: css({
      borderTop: `1px solid ${theme.colors.atmo2}`,
    }),
    gridContainer: css({
      display: "block",
    }),
    textFontStyle: css({
      marginLeft: 4,
      fontWeight: 100,
    }),
    dropDownList: css({
      "& .HvDropdownList-listContainer": {
        padding: 10,
      },
      "& .HvListItem-gutters": {
        padding: 0,
        textAlign: "center",
        height: "auto",
        margin: "1px",
      },
      "& .HvListItem-interactive:not(.HvListItem-disabled):not(.HvListItem-selected):hover":
        {
          backgroundColor: "transparent",
        },
      "& .HvListItem-selected": {
        backgroundColor: "transparent",
      },
      "& .HvFocus-focusDisabled": {
        outline: "none",
      },
      "& .HvOverflowTooltip-tooltipAnchor":{
        width:"auto"
      }
    }),
    dropdownStyle: css({
      width: "250px",
    }),
    dropdownGridStyle: css({
      width: "250px",
      "& .HvBaseDropdown-selection": {
        justifyContent: "center",
      },
      "& .HvFocus-focusDisabled": {
        outline: "none",
      },
      "& .HvBaseDropdown-header": {
        background: allStagesData?.find(
          (option) => option?.name === selectedDropdownValue
        )?.background_color,
        color: allStagesData?.find(
          (option) => option?.name === selectedDropdownValue
        )?.fore_color,
      },
    }),
    itemsText: css({
      display: "flex",
      justifyContent: "space-between",
      paddingBottom: "20px",
    }),
    itemsTextError: css({
      display: "flex",
      justifyContent: "space-between",
    }),
    buttonDiv: css({
      width: "46%",
    }),
    stageBtn: css({
      width: "100%",
    }),
    iconStyle: css({
      marginTop: "20px",
    }),
    labelText: css({
      paddingBottom: "5px",
    }),
    noteTextArea: css({
      marginTop: "10px",
    }),
    publishedText: css({
      color: theme.colors.secondary_60,
    }),
    FeedBgColor: css({
      background: "red",
    }),
    expertColor: css({
      backgroundColor: "blue",
    }),
    rootMui: css({
      height: "30px",
    }),
    inputMui: css({
      "&:focus": {
        backgroundColor: "transparent",
      },
    }),
    selectMui: css({
      textAlign: "center",
    }),
    labelRootMui: css({
      position: "relative",
      top: "8px",
    }),
    listItems: css({
      fontSize: "12px",
      fontWeight: 700,
      paddingTop: "5px",
    }),
    publishedTags: css({
      margin: '0 2px'
    }),
    publishedVersionLabel: css({
      fontSize: '12px',
      fontWeight: 400,
      color: theme.colors.secondary
    })
  };
  const classes = styles;
  const { t } = useTranslation();
  const { getControlPermissionWithoutContextOutdated }=useControlPermissionService();
  const hasAccessPermissionChangeStage = getControlPermissionWithoutContextOutdated(AccessData.changeStage.accessId);

  const DropdownColor = ({ label, backgroundColor, textColor, status }) => {
    return (
      <HvTypography
        style={{
          background: backgroundColor,
          color: textColor,
          height: "30px",
          borderRadius: "3px",
        }}
        id='dropdown-stages'
        className={classes.listItems}
      >
        {label}
      </HvTypography>
    );
  };
  const suggestionData = (stageData) => {
    return stageData?.map((arr) => {
      return {
        label: (
          <DropdownColor
            label={arr?.name}
            backgroundColor={arr?.background_color}
            textColor={arr?.fore_color}
            status={arr}
          />
        ),
        selected: arr?.name === selectedDropdownValue,
      };
    });
  };

  return (
    <div>
      <HvDialog
        id={"select-stage-dialog"}
        className={classes.dialogPopUp}
        open={props.openStageWindow}
        onClose={handleCancelButton}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <HvDialogTitle id={"new-stage-text"} className={classes.dialogTitle}>
            {t("SelectStageDialog.ChangeStageLabel")}
          </HvDialogTitle>

          <HvDialogContent id='stage-dialog-content' className={classes.dialongContentBorder}>
            <div
              className={
                Object.keys(errors)?.length
                  ? classes.itemsTextError
                  : classes.itemsText
              }
              id='dialog-div'
            >
              <div className={classes.buttonDiv} id='button-div'>
                <HvLabel
                  label={t("SelectStageDialog.PresentStageLabel")}
                  className={classes.labelText}
                  id='present-stage'
                />
                <HvButtonWrapper {...AccessData.changeStage}
                  variant="secondaryGhost"
                  className={classes.stageBtn}
                  style={{
                    background: projectInfo?.projectStage?.background_color,
                    color: projectInfo?.projectStage?.fore_color,
                  }}
                  id='present-stage-btn'
                >
                  {projectInfo?.groupName}
                </HvButtonWrapper>
              </div>

              <div className={classes.iconStyle}>
                <Next id='icon-next'/>
              </div>

              <div>
                <Controller
                  name="stageListValues"
                  control={control}
                  render={({ field: { name } }) => (
                    <HvDropdown
                      height={200}
                      className={
                        selectedDropdownValue !== "" &&
                        selectedDropdownValue !== undefined
                          ? classes.dropdownGridStyle
                          : classes.dropdownStyle
                      }
                      id="dropdownStage"
                      aria-label="Single selection"
                      hasTooltips={true}
                      label={t("SelectStageDialog.NewStageLabel")}
                      values={suggestionData(allStagesData)}
                      value={selectedDropdownValue}
                      status={parseStatus(name)}
                      statusMessage={parseStatusMessage(name)}
                      onChange={(selection) => {
                        const value = selection?.label?.props?.label;
                        setValue(name, value, { shouldValidate: true });
                        handleSelection(value);
                      }}
                      classes={{
                        rootList: classes.dropDownList,
                      }}
                      placeholder={t("Placeholders.SelectStatePlaceholder")}
                      disabled={!hasAccessPermissionChangeStage}
                    />
                  )}
                />
              </div>
            </div>
            <Controller
              name="stageNote"
              control={control}
              render={({ field: { name } }) => (
                <HvTextArea
                  label={t("Global.NoteLabel")}
                  placeholder={t("Placeholders.NoteDescription")}
                  id={"selected-stage-note"}
                  status={parseStatus(name)}
                  rows={4}
                  statusMessage={parseStatusMessage(name)}
                  onBlur={(evt, value) => {
                    setValue(name, value, { shouldValidate: true });
                    setIsDirty(true);
                    setNoteValue(value);
                  }}
                  readOnly={!hasAccessPermissionChangeStage}
                />
              )}
            />

            <HvTypography id='published-typography' className={classes.publishedText}>
              {publishedStudyData?.view_published_data?.length ? (
                <>
                  <HvLabel id="published-label" className={classes.publishedVersionLabel} label={t('Projects.PublishedStudiesLabel')} />
                    {publishedStudyData?.view_published_data?.map((item,index) => (
                      <>
                      <HvTag id="published-tag" className={classes.publishedTags} label={`${item?.study_name} v${item?.version_num}`}/>
                      </>
                    ))}
                </>
              ) : (
                t('SelectStageDialog.NoPublishedStuiesLabel')
              )}
            </HvTypography>
          </HvDialogContent>
          <HvDialogActions className={classes.dialogActionsBorder}>
            <HvButton
              variant="secondaryGhost"
              id={"cancel-stage-btn"}
              onClick={handleCancelButton}
            >
              {t("Buttons.Cancel")}
            </HvButton>
            <HvButton
              type="submit"
              id={"submit-btn-stage"}
              onClick={handleSubmit(onSubmit)}
              disabled={!hasAccessPermissionChangeStage}
            >
              {t("Buttons.SubmitBtnLabel")}
            </HvButton>
          </HvDialogActions>
        </form>
      </HvDialog>
    </div>
  );
};

export default React.memo(SelectStageDialog);

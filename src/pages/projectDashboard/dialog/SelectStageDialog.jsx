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
} from "@hitachivantara/uikit-react-core";
import { Next } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import useSelectStageDialog from "./useSelectStageDialog";
import { Controller } from "react-hook-form";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData } from "@core/controlAccessIds";
import useControlPermissionService from "@core/controls/useControlPermissionService";

const SelectStageDialog = (props) => {
  const useStyles = makeStyles((theme) => ({
    dialogPopUp: {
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
    },
    dialogTitle: {
      "& .HvDialogTitle-textWithIcon": {
        marginLeft: 4,
      },
      padding: 16,
    },
    dialogTitleImg: {
      width: 32,
      height: 32,
    },
    dialogContent: {
      display: "grid",
      gap: 8,
    },
    dialongContentBorder: {
      borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    },
    dialogActionsBorder: {
      borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    },
    gridContainer: {
      display: "block",
    },
    textFontStyle: {
      marginLeft: 4,
      fontWeight: 100,
    },
    dropDownList: {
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
    },
    dropdownStyle: {
      width: "250px",
    },
    dropdownGridStyle: {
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
    },
    itemsText: {
      display: "flex",
      justifyContent: "space-between",
      paddingBottom: "20px",
    },
    itemsTextError: {
      display: "flex",
      justifyContent: "space-between",
    },
    buttonDiv: {
      width: "46%",
    },
    stageBtn: {
      width: "100%",
    },
    iconStyle: {
      marginTop: "20px",
    },
    labelText: {
      paddingBottom: "5px",
    },
    noteTextArea: {
      marginTop: "10px",
    },
    publishedText: {
      color: theme.hv.palette.atmosphere.atmo5,
    },
    FeedBgColor: {
      background: "red",
    },
    expertColor: {
      backgroundColor: "blue",
    },
    rootMui: {
      height: "30px",
    },
    inputMui: {
      "&:focus": {
        backgroundColor: "transparent",
      },
    },
    selectMui: {
      textAlign: "center",
    },
    labelRootMui: {
      position: "relative",
      top: "8px",
    },
    listItems: {
      fontSize: "12px",
      fontWeight: 700,
      paddingTop: "5px",
    },
    publishedTags: {
      margin: '0 2px'
    },
    publishedVersionLabel: {
      fontSize: '12px',
      fontWeight: 400,
      color: theme.hv.palette.accent.acce1
    }
  }));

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
  const classes = useStyles();
  const { t } = useTranslation();
  const { getControlPermissionWithoutContextOutdated }=useControlPermissionService();
  const hasAccessPermissionChangeStage = getControlPermissionWithoutContextOutdated(AccessData.changeStage.accessId);

  const DropdownColor = ({ label, backgroundColor, textColor, status }) => {
    return (
      <HvTypography
        style={{
          background: backgroundColor,
          color: textColor,
          height: "25px",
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
            {t("ChangeStageLabel")}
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
                  label={t("PresentStageLabel")}
                  className={classes.labelText}
                  id='present-stage'
                />
                <HvButtonWrapper {...AccessData.changeStage}
                  category="ghost"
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
                      label={t("NewStageLabel")}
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
                      placeholder={t("SelectStatePlaceholder")}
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
                  label={t("NoteLabel")}
                  placeholder={t("NoteDescription")}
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
                  <HvLabel id="published-label" className={classes.publishedVersionLabel} label={t('PublishedStudiesLabel')} />
                    {publishedStudyData?.view_published_data?.map((item,index) => (
                      <>
                      <HvTag id="published-tag" className={classes.publishedTags} disabled label={`${item?.study_name} v${item?.version_num}`}/>
                      </>
                    ))}
                </>
              ) : (
                t('NoPublishedStuiesLabel')
              )}
            </HvTypography>
          </HvDialogContent>
          <HvDialogActions className={classes.dialogActionsBorder}>
            <HvButton
              category="ghost"
              id={"cancel-stage-btn"}
              onClick={handleCancelButton}
            >
              {t("Cancel")}
            </HvButton>
            <HvButton
              type="submit"
              id={"submit-btn-stage"}
              onClick={handleSubmit(onSubmit)}
              disabled={!hasAccessPermissionChangeStage}
            >
              {t("SubmitBtnLabel")}
            </HvButton>
          </HvDialogActions>
        </form>
      </HvDialog>
    </div>
  );
};

export default React.memo(SelectStageDialog);

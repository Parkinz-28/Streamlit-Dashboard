import React, { useState } from "react";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from "react-i18next";

import { ICONS } from "@assets/icons/icons";
import { CompletedStep } from "@hitachivantara/uikit-react-icons";
import {
  HvTypography,
  HvButton,
  HvContainer,
  HvPanel,
  HvTooltip,
  HvTag,
  HvLoading
} from "@hitachivantara/uikit-react-core";
import {
  Close,
  Info,
  Add,
} from "@hitachivantara/uikit-react-icons";
import Popper from "@mui/material/Popper";
import { useDispatch, useSelector } from "react-redux";

import { taskExecutionStatus } from "@core/enums";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import FormulasDialog from "../formulasDialog/FormulasDialog";
import useGatorTaskControlPanel from "./useGatorTaskControlPanel";
import GatorDataModel from "./gatorDataModel/GatorDataModel";
function GatorTaskControlPanelView(props) {
  const {
    handleDiscardDraft,
    setConfirmationDialog,
    handleDraftBtnClick,
    modelData,
    anchorEl,
    open,
    panelToggle,
    displayPanel,
    handlePanelClose,
    handleClickInfoEnter,
    handleClickInfoLeave,
    loadingInOut,
    executionStatus,
    inputMetaData,
    setInputMetaData,
    openConfirmationDialog,
    handleSaveConfirmation,
    openSaveConfirmation,
    setSaveConfirmation,
    outputToggle,
    setOutputToggle,
    showFormulaDialog,
    setShowFormulaDialog,
    handleFormulaDialogResults,
    requiredVariableDetails,
    workSpaceDetails,
    selectedTaskNodeDetails,
    isInputsHasAnyValidationErrors,
    validateVectorGeneratorFlag,
    isLoading,
    saveData,
    isReadyOnly,
    handleExpandPanel
  } = useGatorTaskControlPanel(props);

  const dispatch = useDispatch()

  const useStyles = makeStyles((theme) => ({
    panelRoot: {
      position: "fixed",
      bottom: 0,
      height: "calc(100% / 2.5)",
      padding: 0,
      margin: "8px 0px 0px 0px",
      borderTopLeftRadius: 4,
      borderTopRightRadius: 4,
      width: "100%",
    },
    expanded: {
      height: "calc(100vh - 102px)",
    },
    panelHeader: {
      display: "flex",
      borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
      padding: 5,
      maxWidth: "100%",
    },
    gridItemRight: {
      textAlign: "right",
    },
    nodeImage: {
      paddingRight: 5,
    },
    title: {
      display: "flex",
      alignItems: "center",
    },
    nodeTileStyle: {
      fontSize: 14,
      fontWeight: "bold",
      marginRight: "10px"
    },
    alignRight: {
      marginLeft: "auto",
    },
    popperStyle: {
      boxShadow: "0 2px 12px rgb(65 65 65 / 12%)",
      padding: 15,
      borderRadius: 4,
      width: 255,
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
    },
    taskGroupTitle: {
      paddingBottom: 10,
    },
    versionGroup: {
      paddingTop: "5px",
    },
    inputOutputContainer: {
      width: "100%",
      margin: 0,
      overflow: "auto",
      height: "calc(100% - 50px)",
      display: "flex",
    },
    inputOutputItem: {
      width: "100%",
      "&:first-child": {
        borderRight: `2px solid  ${theme.hv.palette.atmosphere.atmo3}`,
      },
    },
    inputOutputHeader: {
      display: "flex",
      alignItems: "center",
      borderBottom: `2px solid  ${theme.hv.palette.atmosphere.atmo3}`,
      height: 34,
      padding: "0 5px",
    },
    marginAlign: {
      top: 2,
      marginLeft: 20,
      position: "relative",
    },
    inputOutputContent: {
      overflow: "auto",
      height: "calc(100% - 34px)",
    },
    loader: {
      height: "100%",
    },
    loaderMMT: {
      height: "100%",
      marginTop: "70px",
    },
    ValidationErrorImg: {
      color: theme.hv.palette.accent.acce3,
    },
    calculateAlign: {
      marginLeft: "auto",
      display: "flex",
    },
    iconStyle: {
      width: "40px",
      height: "50px",
      marginTop: "50px",
      marginBottom: "30px",
    },
    buttonsGroup: {
      backgroundColor: `${theme.hv.palette.atmosphere.atmo2}`,
      marginBottom: "10px",
    },
    buttonsWrapper: {
      display: "flex",
      width: "98%",
      justifyContent: "center",
      marginRight: "10px",
      alignItems: "center",
      flexFlow: "column",
    },
    buttonsHeight: {
      height: "89%",
    },
    buttonsCenter: {
      height: "50%",
    },
    executionStatusBorder: {
      backgroundColor: `${theme.hv.palette.accent.acce2}`,
      height: 3,
    },
    switchStyle: {
      margin: "0px 10px",
      paddingTop: "8px",
    },
    outputToggle: {
      marginLeft: "auto",
      display: "flex",
    },
    formulaButtonStyle: {
      margin: "0px 10px 0px 10px",
    },
    formulaGeneratedStyles: {
      "&:hover": {
        backgroundColor: theme.hv.palette.semantic.sema7,
      },
      color: theme.hv.palette.accent.acce2,
    },
    generateTable: {
      border: `1px solid ${theme.hv.palette.accent.acce2}`,
      borderRadius: 2,
      color: `${theme.hv.palette.accent.acce2}`,
      "&:hover": {
        border: `1px solid ${theme.hv.palette.accent.acce2}`,
        borderRadius: 2,
      },
    },
    tableIcon: {
      marginLeft: 8,
      marginRight: 8,
    },
    discardBtn: {
      "&:hover": {
        backgroundColor: `${theme.hv.palette.atmosphere.atmo2}`,
      },
    },
    arresterTableButton: {
      "&:hover": {
        backgroundColor: `${theme.hv.palette.semantic.sema7}`,
      },
      color: `${theme.hv.palette.accent.acce2}`,
      margin: "5px",
      backgroundColor: `${theme.hv.palette.semantic.sema7}`,
    },
    table: {
      width: "100%"
    },
    tagHeight: {
      height: "20px"
    }
  }));

  const theme = useTheme();
  const classes = useStyles();
  const { t } = useTranslation();
  const [hidePopper, setHidePopper] = useState(true);
  const selectedNodeStatus = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeStatus);
  const currentExecutingStatus =
    selectedNodeStatus === taskExecutionStatus.Initiated ||
    selectedNodeStatus === taskExecutionStatus.Queued ||
    executionStatus === taskExecutionStatus.Calculating;

  const onScroll = (e) => {
    if (e.target.scrollTop) {
      setHidePopper(false);
    } else {
      setHidePopper(true);
    }
  };

  return (
    <>
      {displayPanel && (
        <HvPanel
          width="100%"
          classes={{
            root: classes.panelRoot,
          }}
          className={panelToggle ? classes.expanded : ""}
        >
          <div
            className={
              executionStatus === taskExecutionStatus.Success && !loadingInOut
                ? classes.executionStatusBorder
                : ""
            }
          ></div>
          <HvContainer className={classes.panelHeader}>
            <div className={classes.title}>
              <img
                className={classes.nodeImage}
                onClick={() => handleExpandPanel(!panelToggle)}
                src={ICONS.TASKNODE}
                alt="tasknode"
              />
              <HvTypography
                variant="xxsTitle"
                component="p"
                classes={{
                  xxsTitle: classes.nodeTileStyle,
                }}
              >
                {props?.node?.data?.label}
              </HvTypography>
              <HvTag className={classes.tagHeight} label={"Study Aggregation"} />
              <HvButton
                category="semantic"
                icon
                aria-label="Info"
                onMouseLeave={handleClickInfoLeave}
                onMouseOver={handleClickInfoEnter}
              >

                <Info />
              </HvButton>
              <Popper
                open={open}
                anchorEl={anchorEl}
                placement="bottom-start"
                className={classes.popperStyle}
                modifiers={[
                  {
                    name: "flip",
                    enabled: true,
                    options: {
                      altBoundary: false,
                      rootBoundary: "viewport",
                      padding: 8,
                    },
                  },
                ]}
              >
                <HvTypography
                  className={classes.taskGroupTitle}
                  variant="highlightText"
                >
                  {t("DerivedFrom")}: {props?.node?.data?.taskName}
                </HvTypography>
                <HvTypography variant="normalText">
                  {props?.node?.data?.description}
                </HvTypography>
                <HvTypography
                  className={classes.versionGroup}
                  variant="normalText"
                >
                  {t("version")} {props?.node?.data?.version}
                </HvTypography>
              </Popper>
            </div>
            <div className={classes.calculateAlign}>
              {!props.isProjectArchived &&
                !loadingInOut &&
                executionStatus === t("Draft") && (
                  <HvButton
                    id={"discard-draft-btn"}
                    className={classes.discardBtn}
                    category="semantic"
                    onClick={() => {
                      handleDraftBtnClick();
                      if (outputToggle) {
                        setOutputToggle(false);
                      }
                    }}
                  >
                    <Close iconSize="XS" />
                    <HvTypography id={"discard-draft-btn-text"} variant="highlightText" className="">
                      {t("DiscardDraft")}
                    </HvTypography>
                  </HvButton>
                )}
              {openConfirmationDialog && (
                <ConfirmationDialogView
                  onConfirmation={handleDiscardDraft}
                  confirmationMsg={openConfirmationDialog}
                  setConfirmationMsg={setConfirmationDialog}
                  messageId={t("DiscardDraftWarningMsg")}
                />
              )}
              {isInputsHasAnyValidationErrors || validateVectorGeneratorFlag ? (
                <HvButton category="semantic">
                  <img
                    alt=""
                    className={classes.linkImg}
                    src={ICONS.WARNINGTRIANGLE}
                  />
                  <HvTypography className={classes.ValidationErrorImg}>
                    {t("ValidationError")}
                  </HvTypography>
                </HvButton>
              ) : ''}

              <HvButton
                startIcon={<CompletedStep color={"atmo1"} />}
                disabled={isReadyOnly}
                onClick={saveData}>Done
                </HvButton>

              <HvButton id="toggle" icon aria-label="Expand/Collapse">
                <img
                  src={panelToggle ? ICONS.COLLAPSE : ICONS.EXPAND}
                  onClick={() => handleExpandPanel(!panelToggle)}
                  alt="toggle"
                />
              </HvButton>
              <HvTooltip
                placement="bottom"
                title={
                  <HvTypography position="bottom">{t("Close")}</HvTypography>
                }
              >
                <HvButton
                  id="close"
                  onClick={() => {
                    handlePanelClose();
                  }}
                  icon
                  aria-label="Actions"
                >
                  <Close />
                </HvButton>
              </HvTooltip>
            </div>
          </HvContainer>
          {isLoading ?
            <HvLoading className={classes.loader} /> :
            <GatorDataModel isReadyOnly={isReadyOnly}/>}
        </HvPanel>
      )}
      {openSaveConfirmation && (
        <ConfirmationDialogView
          defaultButton={true}
          onConfirmation={handleSaveConfirmation}
          confirmationMsg={openSaveConfirmation}
          setConfirmationMsg={setSaveConfirmation}
          messageId={t("UnSavedCanvas")}
        />
      )}
    </>
  );
}

export default React.memo(GatorTaskControlPanelView);

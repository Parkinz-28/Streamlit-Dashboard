import {
  HvLoading,
  HvDialogTitle,
  HvTypography,
  HvButton,
  HvPanel,
  HvTextArea,
} from "@hitachivantara/uikit-react-core";
import { useTheme } from "@mui/styles";
import useAggregatorPanel from "./useAggregatorPanel";
import {
  Close,
  Deploy,
  CompletedStep,
} from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import Divider from "@mui/material/Divider";
import { ICONS } from "../../assets/icons/icons";
import { INPUT, SUCCESS } from "../../core/constants";
import { useTranslation } from "react-i18next";
import PublishDialogView from "./Dialogs/PublishModel/PublishDialogView";
import DataModelTable from "components/dataModel/DataModelTable";
import { publishType } from "../../core/enums";
import { SnackBarView } from "components";
import DeviationDialogView from "./Dialogs/deviationPopup/DeviationDialogView";
import LoaderView from "../loader/LoaderView";
import { integratorStatus } from "../../core/enums";

const useStyles = makeStyles((theme) => ({
  wrapper: {
    width: "500px",
    backgroundColor: "#FBFCFC",
    borderTop: `1px solid ${theme.hv.palette.accent.acce7}`,
    borderLeft: `3px solid ${theme.hv.palette.semantic.sema1}`,
    position: "absolute",
    right: 0,
    height: "calc(100% - 50px)"
  },
  headerAndButton: {
    display: "flex",
    justifyContent: "space-between",
    height: "63px"
  },
  buttonMargin: {
    margin: "auto",
  },
  textWidth: {
    width: "63%",
  },
  listContainer: {
    width: "496px",
    padding: 0,
    overflowY: "scroll",
    height: "calc(100vh - 302px)",
  },
  listContainerHeight: {
    width: "496px",
    padding: 0,
    overflowY: "scroll",
    height: "calc(100vh - 165px)",
  },
  listItem: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    padding: 0,
    margin: "10px 0",
  },
  listText: {
    width: "40%",
    paddingLeft: "5px",
  },
  updateInformationMsg: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  newDataAvailableMsg: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginLeft: "10px"
  },
  updateInformation: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: theme.hv.palette.semantic.sema8,
    marginLeft: "15px",
    marginRight: "15px",
    padding: 0,
    marginBottom: "5px",
  },
  newDataAvailable: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginLeft: "15px",
    marginRight: "15px",
    padding: 0,
    marginBottom: "5px",
    height: "42px",
    background: theme.hv.palette.semantic.sema3
  },
  releaseNoteInfo: {
    marginLeft: 10,
    marginBottom: 20,
    marginTop: 15,
  },
  buttonBack: {
    backgroundColor: theme.hv.palette.semantic.sema1,
    "&:hover": {
      backgroundColor: theme.hv.palette.semantic.sema1,
    },
    "&:active": {
      backgroundColor: theme.hv.palette.semantic.sema1,
    },
    "&:focus": {
      backgroundColor: theme.hv.palette.semantic.sema1,
    },
  },
  outputArea: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    marginLeft: 5,
    position: "relative",
    top: 8,
  },
  bindingButton: {
    padding: 0,
    width: "30px",
    minWidth: "auto",
  },
  inputEditIconStyle: {
    cursor: "pointer",
    visibility: "hidden",
    "&:hover": {
      visibility: "visible",
    },
  },
  bindingBackground: {
    display: "flex",
    alignItems: "center",
    height: 31,
    width: 177,
    justifyContent: "right",
    background: theme.hv.palette.semantic.sema7,
  },
  bindingBtnStyle: {
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    textDecoration: "none",
    height: 32,
    display: "flex",
    alignContent: "center",
    flexWrap: "wrap",
    paddingLeft: 5,
    fontSize: "small",
    flex: "auto",
  },
  bindingStyle: {
    textDecoration: "none",
    paddingRight: 40,
    fontSize: "small",
    textAlign: "right",
    width: 150,
  },
  buttonPublished: {
    pointerEvents: "none",
    margin: "auto",
    backgroundColor: "transparent",
    color: theme.hv.palette.semantic.sema1,
    "&:hover": {
      backgroundColor: "transparent",
    },
    "&:active": {
      backgroundColor: "transparent",
    },
    "&:focus": {
      backgroundColor: "transparent",
    },
  },
  loader: {
    width: "495px",
    height: "83vh"
  },
  releaseNoteWrapper: {
    marginTop: "5px",
    display: "block",
    paddingLeft: "15px",
    marginRight: "15px",
    marginBottom: "5px",
  },
  releaseNoteText: {
    fontSize: "12px",
    fontWeight: 600,
    lineHeight: "18px",
  },
  releaseNoteSubText: {
    fontSize: "12px",
    fontWeight: 400,
    lineHeight: "18px",
    paddingLeft: "8px",
  },
}));

const AggregatorPanelView = (props) => {
  const classes = useStyles();
  const theme = useTheme();
  const {
    checkError,
    showError,
    setShowError,
    isMDSstatus,
    setInputData,
    isLoading,
    onPublishButtonClick,
    setReleaseNotes,
    outputToggle,
    setOutputToggle,
    handlePublishClick,
    setPublishDialog,
    openPublishDialog,
    modelData,
    validateErrors,
    hidePopper,
    setHidePopper,
    releaseNotes,
    setIsDirty,
    isDirty,
    openSnack,
    handleSnackClose,
    snackMessage,
    variant,
    loadingInOut,
    setErrorCounter,
    errorCounter,
    isVectorValidationRequired,
    inputMetaData,
    setInputMetaData,
    closePublish,
    status,
    releaseNotesApi,
    openDeviationview,
    setOpenDeviationview,
    loader,
    deviationFlag,
    workSpaceSliceInfo,
    updateBtnClick
  } = useAggregatorPanel(props);

  const { t } = useTranslation();
  return (
    <>
    <div className={classes.wrapper}>
      {!loadingInOut && !isLoading ? (
        <div>
          <div className={classes.headerAndButton}>
            <HvDialogTitle
              id="min-max-title"
              className={classes.textWidth}
              customIcon={<img src={ICONS.INTEGRATOR} />}
            >
              {t("studyoutput")}
            </HvDialogTitle>
            {!props.isProjectArchived ? (
              status === publishType.Preliminary ||
              status === publishType.Approved ? (
                <HvButton
                  startIcon={<Deploy color={theme.hv.palette.semantic.sema1} />}
                  className={classes.buttonPublished}
                  category="primary"
                  aria-label="Play"
                >
                  {t("Published")}
                </HvButton>
              ) : (
                <HvButton
                  startIcon={<Deploy color={"atmo1"} />}
                  className={[classes.buttonMargin, classes.buttonBack]}
                  category="primary"
                  aria-label="Play"
                  disabled={workSpaceSliceInfo.studyStatus === integratorStatus.Outdated || deviationFlag}
                  onClick={() => handlePublishClick()}
                >
                  {t("Publish")}
                </HvButton>
              )
            ) : null}
            <HvButton
              className={classes.buttonMargin}
              icon
              aria-label="Close"
              id="Close"
              onClick={(e) => props.closAggregatorPanel()}
            >
              <Close />
            </HvButton>
          </div>
          {isMDSstatus && !deviationFlag &&
            (status === publishType.Preliminary ||
              status === publishType.Approved) && (
              <div className={classes.updateInformation}>
                <div className={classes.updateInformationMsg}>
                  <CompletedStep />
                  <HvTypography>{t("publishedtoMaster")}</HvTypography>
                </div>
              </div>
            )}
            {workSpaceSliceInfo.studyStatus === integratorStatus.Outdated || deviationFlag && !(status === publishType.Preliminary ||
              status === publishType.Approved) ? (
              <div className={classes.newDataAvailable}>
                <div className={classes.newDataAvailableMsg}>
                  <img src={ICONS.WARNING}></img>
                  <HvTypography>{t("NewDataAvailableTextAgg")}</HvTypography>
                </div>
                <HvButton
                  variant="ghost"
                  onClick={() => updateBtnClick()}
                >
                {t("updateBtnTitle")}
            </HvButton>
              </div>
            ) : null}
          <Divider className={classes.divider}></Divider>
          {(status === publishType.Preliminary ||
            status === publishType.Approved) && (
            <div className={classes.releaseNoteWrapper}>
              <HvTextArea
                hideCounter
                className={classes.textArea}
                defaultValue={releaseNotesApi}
                label={t("ReleaseNotes")}
                readOnly
                rows={2}
              />
            </div>
          )}
          <HvPanel
            className={
              status === publishType.Preliminary ||
              status === publishType.Approved || workSpaceSliceInfo.studyStatus === integratorStatus.Outdated || deviationFlag
                ? classes.listContainer
                : classes.listContainerHeight
            }
          >
            <DataModelTable
              modelData={modelData.input}
              nodes={props.nodes}
              type={INPUT}
              workspaceId={props.workspaceId}
              checkError={checkError}
              setShowError={setShowError}
              showError={showError}
              isProjectArchived={
                props.isProjectArchived ||
                status === publishType.Preliminary ||
                status === publishType.Approved
              }
              executionStatus={SUCCESS}
              publish={true}
              setdata={setInputData}
              setIsDirty={setIsDirty}
              isDirty={isDirty}
              errorCounter={errorCounter}
              setErrorCounter={setErrorCounter}
              dataBindingNodes={props.dataBindingNodes}
              isVectorValidationRequired={isVectorValidationRequired}
              setInputMetaData={setInputMetaData}
              inputMetaData={inputMetaData}
              validateErrors={validateErrors}
              aggregatorPanel={true}
              openControlPanelClick={props.openControlPanelClick}
              setHidePopper={setHidePopper}
              hidePopper={hidePopper}
            />
          </HvPanel>
          {openPublishDialog && (
            <PublishDialogView
              onPublishClicked={onPublishButtonClick}
              openPublishDialog={openPublishDialog}
              setPublishDialog={setPublishDialog}
              closeDialog={closePublish}
              setReleaseNotes={setReleaseNotes}
              releaseNotes={releaseNotes}
              outputToggle={outputToggle}
              setOutputToggle={setOutputToggle}
            />
          )}
        </div>
      ) : (
        <HvLoading className={classes.loader} />
      )}
      <SnackBarView
        openSnack={openSnack}
        handleSnackClose={handleSnackClose}
        snackMessage={snackMessage}
        variant={variant}
      />
      {openDeviationview && <DeviationDialogView openDeviationview={openDeviationview} setOpenDeviationview={setOpenDeviationview} workspaceId={props.workspaceId} closePublish={closePublish} closAggregatorPanel={props.closAggregatorPanel} unSelectNode={props.unSelectNode}/>}
    </div>
    <LoaderView loader={loader}/>
    </>
  );
};

export default AggregatorPanelView;

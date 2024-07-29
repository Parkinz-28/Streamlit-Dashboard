import React from "react";
import { useDispatch } from "react-redux";
import { Table, Previous } from "@hitachivantara/uikit-react-icons";
import {
  HvButton,
  HvDialog,
  HvDialogActions,
  HvDialogContent,
  HvDialogTitle,
  HvLoading,
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import FirstTableSelector from "./Fragments/FirstTableSelector";
import SecondTableSelector from "./Fragments/SecondTableSelector";
import useArresterTable from "./useArresterTable";
import CurrentSharingView from "./CurrentSharing/CurrentSharingView";
import { setToggleTableArresterWindow } from "./store/arresterTableSlice";
import { t } from "i18next";

const useStyles = makeStyles((theme) => ({
  editButton: {
    border: `1px solid ${theme.hv.palette.accent.acce1}`,
    position: "absolute",
    top: 16,
    left: 15,
    "&:hover": {
      border: `1px solid ${theme.hv.palette.accent.acce1}`,
    },
  },
  firstDialogPopUp: {
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "100%",
      maxHeight: "90%",
      minWidth: "40%",
    },
    "& .HvDialog-closeButton": {
      minWidth: 30,
      marginTop: -4,
      marginRight: -4
    },
  },
  secondDialogPopUp: {
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "100%",
      maxHeight: "100%",
      minWidth: "80%",
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      minWidth: 30,
      marginTop: -4,
      marginRight: -4
    },
  },
  dialogTitle: {
    padding: "16px 16px",
    borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    "& .HvDialogTitle-textWithIcon":{
      marginLeft: 4,
    }
  },
  dialogAction: {
    position: "relative",
    padding: 16,  
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
  },
  dialogContent: {
    width: "auto",
    padding: "0px 16px 0px 16px",
    marginTop: 16
  },
  inputStyle: {
    marginTop: 10,
    width: 150,
    marginLeft: 0,
    paddingRight: 2,
    paddingBottom: 3,
    height: 32,
    border: "1px solid black",
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
      backgroundColor: "none",
    },
    "& .HvBaseInput-input": {
      textAlign: "right",
      marginLeft: 5,
      marginRight: 5,
    },
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        height: 30,
      },
    },
  },
  buttonStyle:{
    marginLeft: '8px !important',
    padding: '7px 16px'
  }
}));

const ArresterTable = (props) => {
  const styling = useStyles();
  const dispatch = useDispatch();
  const {
    handleCloseCurrentSharing,
    showCurrentSharing,
    handleCurrentSharing,
    onGenerateClick,
    onCloseClick,
    setConfirmationDialog,
    openConfirmationDialog,
    onConfirmationClick,
    setEnergyFactor,
    energyFactor,
    onInsertValuesClick,
    isLoading,
    checkAllErrors,
    taskId,
    selectedArresterTableRecord,
    isViewerRole,
    selectedNode,
    workSpaceId,
    isArchivedOrPublished,
    label,
    studyResourceGroupId,
    currentSharingParam,
    insertValueToggle,
    toggleTableArresterWindow,
    saveEdgesInStorage
  } = useArresterTable(props);

  return (
    <div>
      <HvDialog
        id="first-dialog-arrester"
        open={props.showArresterTable}
        onClose={onCloseClick}
        className={
          !toggleTableArresterWindow
            ? styling.firstDialogPopUp
            : styling.secondDialogPopUp
        }
      >
        <HvDialogTitle className={styling.dialogTitle} customIcon={<Table />} variant="xxsTitle" >
          {!toggleTableArresterWindow ? t("GeneralInputs") : t("ARRESTERTABLE") }
        </HvDialogTitle>
        <HvDialogContent className={styling.dialogContent}>
          {!toggleTableArresterWindow ? (
            <FirstTableSelector 
             taskLabel={label}
             handleArresterTableDialogPopup={props.handleArresterTableDialogPopup} 
             setModelData={props.setModelData} 
             modelData={props.modelData} 
             setInputMetaData={props.setInputMetaData} 
             inputMetaData={props.inputMetaData} 
             workspaceId={workSpaceId} 
             taskID={taskId} />
          ) : (
            <SecondTableSelector
              handleCurrentSharing={handleCurrentSharing}
              energyFact={energyFactor}
              isLoading={props?.isLoading}
              groupId={studyResourceGroupId}
              isViewerRole={isViewerRole}
            />
          )}
          {showCurrentSharing && (
            <CurrentSharingView
              defualtEnergyFactor={
                currentSharingParam[3]?.value?.value
              }
              handleCloseCurrentSharing={handleCloseCurrentSharing}
              setEnergyFactor={setEnergyFactor}
            />
          )}
        </HvDialogContent>
        <HvDialogActions className={styling.dialogAction}>
          {toggleTableArresterWindow && (
            <HvButton
              id="edit-arrester-table-btn"
              category="secondary"
              className={styling.editButton}
              startIcon={<Previous />}
              onClick={() => {
                dispatch(setToggleTableArresterWindow(false));
                saveEdgesInStorage();
              }}
              disabled={isArchivedOrPublished || isViewerRole}
            >
              {t("Edit")}
            </HvButton>
          )}
          <HvButton className={styling.buttonStyle} id="cancel-btn-arrester" category="ghost" onClick={() => onCloseClick()} disabled={isLoading}>
            Cancel
          </HvButton>
          {!toggleTableArresterWindow ? (
            <HvButton
              onClick={() => {
                checkAllErrors(selectedNode);
                onGenerateClick();
              }}
              id="table-btn-arrester"
              disabled={isArchivedOrPublished || isViewerRole}
              startIcon={ isLoading && <HvLoading small color="white" style={{padding:'0 2px 0 2px'}}></HvLoading>}
            >
              {t("GenerateTable")}
            </HvButton>
          ) : (
            <HvButton className={styling.buttonStyle} id="insert-value-btn" disabled={insertValueToggle || isArchivedOrPublished ||  isViewerRole || selectedArresterTableRecord === null}
              onClick={() => onInsertValuesClick()}>
              {t("InsertValues")}
            </HvButton>
          )}
        </HvDialogActions>
      </HvDialog>
      {openConfirmationDialog && (
        <ConfirmationDialogView
          onConfirmation={onConfirmationClick}
          confirmationMsg={openConfirmationDialog}
          setConfirmationMsg={setConfirmationDialog}
          messageId={t("OnCancelConfimationMessage")}
        />
      )}
    </div>
  );
};

export default React.memo(ArresterTable);

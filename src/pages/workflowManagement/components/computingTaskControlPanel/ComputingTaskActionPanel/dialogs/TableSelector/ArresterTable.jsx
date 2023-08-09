import {
  HvButton,
  HvDialog,
  HvDialogActions,
  HvDialogContent,
  HvDialogTitle,
  HvLoading,
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import React from "react";
import FirstTableSelector from "./Fragments/FirstTableSelector";
import { Table, Previous } from "@hitachivantara/uikit-react-icons";
import SecondTableSelector from "./Fragments/SecondTableSelector";
import { useSelector, useDispatch } from "react-redux";
import useArresterTable from "./useArresterTable";
import { t } from "i18next";
import { SnackBarView } from "../../../../../../../components";
import ConfirmationDialogView from "components/confirmationDialog/ConfimationDialogView";
import CurrentSharingView from "./CurrentSharing/CurrentSharingView";
import { setToggleTableArresterWindow } from "./store/arresterTableSlice";

const useStyles = makeStyles((theme) => ({
  editButton: {
    border: `1px solid ${theme.hv.palette.accent.acce1}`,
    position: "absolute",
    top: 10,
    left: 20,
    "&:hover": {
      border: `1px solid ${theme.hv.palette.accent.acce1}`,
    },
  },
  firstDialogPopUp: {
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "auto",
      maxHeight: "90%",
      minWidth: "40%",
    },
    "& .HvDialog-closeButton": {
      minWidth: 30,
      marginTop: -10
    },
  },
  secondDialogPopUp: {
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "100%",
      maxHeight: "100%",
      minWidth: "80%",
    },
    "& .HvDialog-closeButton": {
      minWidth: 30,
      marginTop: -10
    },
  },
  dialogTitle: {
    padding: "10px 20px",
    borderBottom: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
  },
  dialogAction: {
    position: "relative",
    padding: "10px 20px"    
  },
  dialogContent: {
    width: "auto",
    padding: "0px 20px 5px 20px"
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
}));
const ArresterTable = (props) => {
  const styling = useStyles();
  const {
    handleCloseCurrentSharing,
    showCurrentSharing,
    handleCurrentSharing,
    onGenerateClick,
    openSnack,
    variant,
    snackMessage,
    handleSnackClose,
    onCloseClick,
    setConfirmationDialog,
    openConfirmationDialog,
    onConfirmationClick,
    setEnergyFactor,
    energyFactor,
    onInsertValuesClick,
    isLoading,
    checkAllErrors,
    selectedArresterTableRecord
  } = useArresterTable(props);
  const currentSharingParam = useSelector(
    (store) => store.arresterTableStore.currentSharingParam
  );
  const insertValueToggle = useSelector(
    (store) => store.arresterTableStore.insertValueToggle
  );
  const toggleTableArresterWindow = useSelector((store) => store.arresterTableStore.toggleTableArresterWindow);

  const dispatch = useDispatch();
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
        <HvDialogTitle className={styling.dialogTitle} customIcon={<Table />}>
          {!toggleTableArresterWindow ? t("GeneralInputs") : t("ARRESTERTABLE") }
        </HvDialogTitle>
        <HvDialogContent className={styling.dialogContent}>
          {!toggleTableArresterWindow ? (
            <FirstTableSelector boundValue={props.boundValue}
            setboundValue={props.setboundValue} handleArresterTableDialogPopup={props.handleArresterTableDialogPopup} setSearchParams={props.setSearchParams} setModelData={props.setModelData} modelData={props.modelData} setInputMetaData={props.setInputMetaData} inputMetaData={props.inputMetaData} workspaceId={props.workspaceId} nodes={props.nodes} taskID={props?.taskID} isProjectArchived = {props.isProjectArchived}/>
          ) : (
            <SecondTableSelector
              handleCurrentSharing={handleCurrentSharing}
              energyFact={energyFactor}
              isProjectArchived = {props.isProjectArchived}
              isLoading={props?.isLoading}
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
              }}
              disabled={props.isProjectArchived}
            >
              {t("Edit")}
            </HvButton>
          )}
          <HvButton id="cancel-btn-arrester" category="ghost" onClick={() => onCloseClick()} disabled={isLoading}>
            Cancel
          </HvButton>
          {!toggleTableArresterWindow ? (
            <HvButton
              onClick={() => {
                checkAllErrors();
                onGenerateClick();
              }}
              id="table-btn-arrester"
              disabled={props.isProjectArchived}
              startIcon={ isLoading && <HvLoading small color="white" style={{padding:'0 2px 0 2px'}}></HvLoading>}
            >
              {t("GenerateTable")}
            </HvButton>
          ) : (
            <HvButton id="insert-value-btn" disabled={insertValueToggle || props.isProjectArchived || selectedArresterTableRecord === null}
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
        />
      )}
      <SnackBarView
        openSnack={openSnack}
        handleSnackClose={handleSnackClose}
        snackMessage={snackMessage}
        variant={variant}
      />
    </div>
  );
};

export default React.memo(ArresterTable);

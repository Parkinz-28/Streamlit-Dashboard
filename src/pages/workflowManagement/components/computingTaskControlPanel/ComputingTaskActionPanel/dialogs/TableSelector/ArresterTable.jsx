import React from "react";
import PropTypes from "prop-types";
import {
  HvButton,
  HvDialog,
  HvDialogActions,
  HvDialogContent,
  HvDialogTitle,
  HvLoading,
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { Table, Previous } from "@hitachivantara/uikit-react-icons";
import { useSelector, useDispatch } from "react-redux";
import { t } from "i18next";

import FirstTableSelector from "./Fragments/FirstTableSelector";
import SecondTableSelector from "./Fragments/SecondTableSelector";
import useArresterTable from "./useArresterTable";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import CurrentSharingView from "./CurrentSharing/CurrentSharingView";
import { setToggleTableArresterWindow } from "./store/arresterTableSlice";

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
    isViewerRole
  } = useArresterTable(props);
  const currentSharingParam = useSelector(
    (store) => store.arresterTableStore.currentSharingParam
  );
  const insertValueToggle = useSelector(
    (store) => store.arresterTableStore.insertValueToggle
  );
  const toggleTableArresterWindow = useSelector((store) => store.arresterTableStore.toggleTableArresterWindow);
  const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);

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
        <HvDialogTitle className={styling.dialogTitle} customIcon={<Table />} variant="xxsTitle" >
          {!toggleTableArresterWindow ? t("GeneralInputs") : t("ARRESTERTABLE") }
        </HvDialogTitle>
        <HvDialogContent className={styling.dialogContent}>
          {!toggleTableArresterWindow ? (
            <FirstTableSelector boundValue={props.boundValue}  taskLabel={props?.taskLabel}
            setboundValue={props.setboundValue} handleArresterTableDialogPopup={props.handleArresterTableDialogPopup} setSearchParams={props.setSearchParams} setModelData={props.setModelData} modelData={props.modelData} setInputMetaData={props.setInputMetaData} inputMetaData={props.inputMetaData} workspaceId={props.workspaceId} nodes={props.nodes} taskID={taskId} isProjectArchived = {props.isProjectArchived}/>
          ) : (
            <SecondTableSelector
              handleCurrentSharing={handleCurrentSharing}
              energyFact={energyFactor}
              isProjectArchived = {props.isProjectArchived}
              isLoading={props?.isLoading}
              groupId={props?.groupId}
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
                getCanvasDetails.saveEdgesInStorage();
              }}
              disabled={props.isProjectArchived || isViewerRole}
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
                checkAllErrors();
                onGenerateClick();
              }}
              id="table-btn-arrester"
              disabled={props.isProjectArchived || isViewerRole}
              startIcon={ isLoading && <HvLoading small color="white" style={{padding:'0 2px 0 2px'}}></HvLoading>}
            >
              {t("GenerateTable")}
            </HvButton>
          ) : (
            <HvButton className={styling.buttonStyle} id="insert-value-btn" disabled={insertValueToggle || props.isProjectArchived ||  isViewerRole || selectedArresterTableRecord === null}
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

ArresterTable.propTypes = {
  isProjectArchived: PropTypes.bool
};

ArresterTable.defaultProps = {
  isProjectArchived: false
};
export default React.memo(ArresterTable);

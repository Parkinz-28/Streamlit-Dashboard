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
  theme,
} from "@hitachivantara/uikit-react-core";
import FirstTableSelector from "./Fragments/FirstTableSelector";
import SecondTableSelector from "./Fragments/SecondTableSelector";
import useArresterTable from "./useArresterTable";
import CurrentSharingView from "./CurrentSharing/CurrentSharingView";
import { setToggleTableArresterWindow } from "./store/arresterTableSlice";
import { t } from "i18next";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { css } from "@emotion/css";

const styles = {
  editButton: css({
    border: `1px solid ${theme.colors.secondary}`,
    position: "absolute",
    top: 16,
    left: 15,
    "&:hover": {
      border: `1px solid ${theme.colors.secondary}`,
    },
  }),
  firstDialogPopUp: css({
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
  }),
  secondDialogPopUp: css({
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
  }),
  dialogTitle: css({
    padding: "16px 16px",
    borderBottom: `1px solid ${theme.colors.atmo2}`,
    "& .HvDialogTitle-textWithIcon":{
      marginLeft: 4,
    }
  }),
  dialogAction: css({
    position: "relative",
    padding: 16,  
    borderTop: `1px solid ${theme.colors.atmo2}`,
  }),
  dialogContent: css({
    width: "auto",
    padding: "0px 16px 0px 16px",
    marginTop: 16,
    marginLeft: 0,
  }),
  inputStyle: css({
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
  }),
  buttonStyle:css({
    marginLeft: '8px !important',
    padding: '7px 16px'
  })
};

const ArresterTable = (props) => {
  const styling = styles;
  const dispatch = useDispatch();
  const {
    handleCloseCurrentSharing,
    showCurrentSharing,
    handleCurrentSharing,
    onGenerateClick,
    onCloseClick,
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
    label,
    studyResourceGroupId,
    currentSharingParam,
    insertValueToggle,
    toggleTableArresterWindow,
    isPublished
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
        <HvDialogContent indentContent className={styling.dialogContent}>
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
            <HvButtonWrapper {...AccessData.arresterTableAccess} accessType={AccessType.enablement} andAccess={isPublished} 
              id="edit-arrester-table-btn"
              variant="secondarySubtle"
              className={styling.editButton}
              startIcon={<Previous />}
              onClick={() => {
                dispatch(setToggleTableArresterWindow(false));
              }}
            >
              {t("Edit")}
            </HvButtonWrapper>
          )}
          <HvButton className={styling.buttonStyle} id="cancel-btn-arrester" variant="secondaryGhost" onClick={() => onCloseClick()} disabled={isLoading}>
            Cancel
          </HvButton>
          {!toggleTableArresterWindow ? (
            <HvButtonWrapper {...AccessData.arresterTableAccess} accessType={AccessType.enablement} andAccess ={isPublished}
              onClick={() => {
                checkAllErrors(selectedNode);
                onGenerateClick();
              }}
              id="table-btn-arrester"
              startIcon={ isLoading && <HvLoading small color="white" style={{padding:'0 2px 0 2px'}}></HvLoading>}
            >
              {t("GenerateTable")}
            </HvButtonWrapper>
          ) : (
            <HvButtonWrapper {...AccessData.arresterTableAccess} 
              accessType={AccessType.enablement} 
              andAccess ={insertValueToggle || isPublished || selectedArresterTableRecord === null}
              className={styling.buttonStyle} 
              id="insert-value-btn" 
              onClick={() => onInsertValuesClick()}>
              {t("InsertValues")}
            </HvButtonWrapper>
          )}
        </HvDialogActions>
      </HvDialog>
    </div>
  );
};

export default React.memo(ArresterTable);

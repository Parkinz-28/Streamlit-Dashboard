import React from "react";
import PropTypes from "prop-types";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import {
  HvTypography,
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
} from "@hitachivantara/uikit-react-core";
import { taskNodeTypes } from "@core/enums";

import { ARCHIVED, DRAFT_NODE, EMPTY_VAL } from "@core/constants";
import { useDispatch, useSelector } from "react-redux";
import { updatevalues } from "../../store/gatorSlice";
import { resolveAlias } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { HvTextAreaWrapper, HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";

const useStyles = makeStyles((theme) => ({
  dialogPopUp: {
    "& .HvDialog-paper": {
      width: "50%",
    },
    "& .HvDialog-closeButton": {
      top: "13px",
    },
    "& .HvDialogContent-root": {
      paddingTop: "4px",
    },
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
      "& .HvBaseInput-inputRootMultiline": {
        "& .HvBaseInput-input": {
          border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
          padding: "5px 6px",
        },
      },
    },
  },
  dialogAction: {
    justifyContent: "center",
    padding: "6px",
    "& .HvButton-ghostDisabled": {
      color: theme.hv.palette.accent.acce1,
      pointerEvents: "none",
    },
  },
  editTextAreaStyle: {
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    wordBreak: "break-all",
  },
  bindingFontStyle: {
    fontStyle: "italic",
  },
}));
const LargeViewModal = (props) => {
  const styling = useStyles();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const isViewerRole = useSelector(
    (appSlice) => appSlice.appPrivileges.isViewerRole
  );
  const isPublished = useSelector((store) => store.workspaceStore.isPublished);
  const isProjectArchived = useSelector((store) => store.workspaceStore.selectedProject?.projectStatus === ARCHIVED);
  const isCanvasLocked = useSelector((store) => store.workspaceStore.isCanvasLocked);

  const isReadOnly =
    props.tabelStatus === DRAFT_NODE ||
    isProjectArchived ||
    isViewerRole || props.nodeType === taskNodeTypes.integrator ;
    
    const hasBinding = (item) => {
      return item?.isBinding;
  };
  let gatorDataValues = useSelector((state) => state.gatorStore.gatorDataValues);
  const cellData = `${props?.saveGatorTableData?.column?.key}.${props?.saveGatorTableData?.param?.key}`;
  let resolvedValue =  gatorDataValues !== null ? resolveAlias(gatorDataValues[cellData]?.value,
  props.inputMetaDataDetails?.aliases,
  true) : null;
  let result;

const displayDefaultValue = () => {
  if (gatorDataValues !== null && hasBinding(gatorDataValues[cellData])) {
    if (resolvedValue === EMPTY_VAL) {
      result = "";
    } else {
      result = resolvedValue;
    }
  } else if (gatorDataValues !== null) {
      result = gatorDataValues[cellData]?.value || "";
  } else {
    result = "";
  }
  return result;
};

  return (
    <div>
      <HvDialog
        open={props.openLargeView}
        className={styling.dialogPopUp}
        onClose={() => {
          props.setOpenLargeView(false);
        }}
      >
        <HvDialogTitle>
          <HvTypography variant="highlightText" component="h6">
            {props?.saveGatorTableData?.param?.sourceDisplayName}
          </HvTypography>
        </HvDialogTitle>
        <HvDialogContent>
          <form
            id="dialog-form-gator-table"
            onSubmit={(evt) => {
              evt.preventDefault();
              props.setOpenLargeView(false);
              const formData = new FormData(evt.target);
              let formValue = formData.get("body").replace(/\n/g, "").trim();
              dispatch(
                updatevalues({
                  value: formValue,
                  param: props?.saveGatorTableData?.param,
                  column: props?.saveGatorTableData?.column,
                })
              );
            }}
          >
            <HvTextAreaWrapper {...AccessData.inputPanelAccess} accessType={AccessType.readOnly}
              andAccess={isReadOnly || isPublished || isCanvasLocked}
              name="body"
              defaultValue={displayDefaultValue}
              rows={6}
            />
          </form>
        </HvDialogContent>
        { 
        !isPublished && !isReadOnly && !isCanvasLocked? (
          <HvDialogActions className={styling.dialogAction}>
            <HvButtonWrapper {...AccessData.inputPanelAccess}
              andAccess={isReadOnly || isPublished || isCanvasLocked}
              className={styling.okBtnStyle}
              type="submit"
              form="dialog-form-gator-table"
              category="ghost"
            >
              {t("OK")}
            </HvButtonWrapper>
          </HvDialogActions>
        ) : (
          <></>
        )}
      </HvDialog>
    </div>
  );
};
LargeViewModal.propTypes = {
  openLargeView: PropTypes.bool,
  saveGatorTableData: PropTypes.object,
  tabelStatus: PropTypes.string,
  nodeType: PropTypes.string,
  setOpenLargeView: PropTypes.func,
  value: PropTypes.object
};

export default React.memo(LargeViewModal);

import React from "react";
import PropTypes from "prop-types";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import {
  HvButton,
  HvTypography,
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvTextArea,
  HvDialogActions,
} from "@hitachivantara/uikit-react-core";
import { taskNodeTypes } from "@core/enums";

import { ARCHIVED, DRAFT_NODE } from "@core/constants";
import { useDispatch, useSelector } from "react-redux";
import { updatevalues } from "../../store/gatorSlice";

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
  okBtnStyle: {
    marginRight: "253px",
  },
  dialogAction: {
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
  const isProjectArchived = useSelector((store) => store.workspaceStore.selectedProject?.projectStatus);

  const isReadOnly =
    props.tabelStatus === DRAFT_NODE ||
    isProjectArchived === ARCHIVED ||
    isViewerRole || props.nodeType === taskNodeTypes.integrator ;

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
            <HvTextArea
              name="body"
              defaultValue={
                props.value ?
                props?.value[
                    `${props?.saveGatorTableData?.column?.key}.${props?.saveGatorTableData?.param?.key}`
                  ]?.value
                  : ''
              }
              readOnly={isReadOnly || isPublished}
              rows={6}
            />
          </form>
        </HvDialogContent>
        {!isPublished ? (
          <HvDialogActions className={styling.dialogAction}>
            <HvButton
              className={styling.okBtnStyle}
              type="submit"
              form="dialog-form-gator-table"
              category="ghost"
              disabled={isReadOnly || isPublished}
            >
              {t("OK")}
            </HvButton>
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

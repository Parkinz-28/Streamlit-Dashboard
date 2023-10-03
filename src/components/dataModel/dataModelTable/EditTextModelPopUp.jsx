import React from "react";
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

import { taskExecutionStatus } from "core/enums";
import { ARRAY, EMPTY_VAL, OBJECT, OUTPUT } from "core/constants";
import { orderSelectedObject } from "core/utilities/arresterTableUtilities";
import { CommaSeparated, EscapedCharachter, SemicolonSeparated } from "core/utilities/regex";
import { getParsedValues } from "core/utilities/dataModelUtilities";
import { updateControlPanelValues } from "pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import { useDispatch } from "react-redux";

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
          padding: '5px 6px'
        },
      },
    },
  },
  okBtnStyle: {
    marginRight: "253px",
  },
  dialogAction: {
    padding: "6px",
  },
  editTextAreaStyle: {
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    wordBreak:'break-all'
  },
  bindingFontStyle:{
    fontStyle: "italic"
  }
}));
const EditTextModelPopUp = (props) => {
  const styling = useStyles();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  return (
    <div>
      <HvDialog
        open={props.showTextModel}
        className={styling.dialogPopUp}
        onClose={()=>{props.setShowTextModel(false)}}
      >
        <HvDialogTitle>
          <HvTypography variant="highlightText" component="h6">
            {props?.displayName}
          </HvTypography>
        </HvDialogTitle>
        <HvDialogContent>
          <form
            id="dialog-form"
            onSubmit={(evt) => {
              evt.preventDefault();
              props.setShowTextModel(false);
              const formData = new FormData(evt.target);
              let formValue = formData
                .get("body")
                .replace(/\n/g, "")
                .trim()
                .replace(/ /g, "");
              formValue = getParsedValues(formValue)
              dispatch(updateControlPanelValues({
                groupKey: props.groupKey,
                parameterKey: props.parameterKey,
                valueKey: "value",
                updateKey: "value",
                value: formValue,
              }))
            }}
          >
            <HvTextArea
              name="body"
              defaultValue={props.value}
              readOnly={props.type === OUTPUT}
              rows={6}
            />
          </form>
        </HvDialogContent>
          <HvDialogActions className={styling.dialogAction}>
            <HvButton
              className={styling.okBtnStyle}
              type="submit"
              form="dialog-form"
              category="ghost"
              disabled={props.type === OUTPUT}
            >
              {t("OK")}
            </HvButton>
          </HvDialogActions>
      </HvDialog>
    </div>
  );
};

export default React.memo(EditTextModelPopUp);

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
  // const objStr = JSON.stringify(props?.editInputInfo?.value); // Convert the object to a string using JSON.stringify()
  // const values = Object.values(objStr); // Get an array of the object's values
  // const joinedValues = values.join(";");
  // const value =
  //   props?.editInputInfo?.value !== "" && props?.editInputInfo?.value !== null && props?.editInputInfo?.value_type !== OBJECT
  //     ? props?.editInputInfo?.value &&
  //       typeof props?.editInputInfo?.value != ARRAY
  //       ? props?.editInputInfo?.value
  //           .toString()
  //           .replace(EscapedCharachter, "")
  //           .replace(SemicolonSeparated, ";\n")
  //           .replace(CommaSeparated,", ")
  //       : joinedValues
  //     :  props?.editInputInfo?.value_type === OBJECT ? 
  //     orderSelectedObject(JSON.parse(props?.editInputInfo?.value.toString())) 
  //     : "";
  // let isexcutionSuccessorFailed =
  //   props.executionStatus === taskExecutionStatus.Success ||
  //   props.executionStatus === taskExecutionStatus.Failed;
  // const disableTextArea =
  //   props.editInputInfo?.value_type === "object" ||
  //   props.editInputInfo?.isVectorGenerated ||
  //   props.isProjectArchived ||
  //   isexcutionSuccessorFailed
  //     ? true
  //     : !props.editInputInfo.isEnabled;
  // const handlePageRefresh = () => {
  //   window.addEventListener("beforeunload", function (e) {
  //     var confirmationMessage = t("WorkspaceDirtyWarningMsg");

  //     (e || window.event).returnValue = confirmationMessage;
  //     return confirmationMessage;
  //   });
  // };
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
              // className={
              //   `${!props.editInputInfo.isEnabled ? styling.editTextAreaStyle : ""} ${value.toString().includes(EMPTY_VAL) && (disableTextArea || props.type === OUTPUT) ? styling.bindingFontStyle : ""}`
              // }
              name="body"
              defaultValue={props.value}
              // readOnly={disableTextArea || props.type === OUTPUT}
              // defaultValue={ props.editInputInfo?.value_type !== "object"? value : JSON.stringify(JSON.parse(value.toString()), null, 2)}
              rows={6}
            />
          </form>
        </HvDialogContent>
        {/* {!props.isProjectArchived &&
        !props.editInputInfo?.isVectorGenerated &&
        props.editInputInfo?.value_type !== "object" ? ( */}
          <HvDialogActions className={styling.dialogAction}>
            <HvButton
              className={styling.okBtnStyle}
              type="submit"
              form="dialog-form"
              category="ghost"
              // disabled={disableTextArea || props.type === OUTPUT ? true : false}
            >
              {t("OK")}
            </HvButton>
          </HvDialogActions>
        {/* ) : (
          <></>
        )} */}
      </HvDialog>
    </div>
  );
};

export default React.memo(EditTextModelPopUp);

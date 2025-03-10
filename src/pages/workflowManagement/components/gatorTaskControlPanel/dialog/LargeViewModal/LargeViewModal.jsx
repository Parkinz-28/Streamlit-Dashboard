import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import {
  HvTypography,
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  theme,
} from "@hitachivantara/uikit-react-core";

import { EMPTY_VAL } from "@core/constants";
import { useDispatch, useSelector } from "react-redux";
import { updatevalues } from "../../store/gatorSlice";
import metaDataService from "@core/utilities/metaDataService";
import { HvTextAreaWrapper, HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { css } from "@emotion/css";

const styles = {
  dialogPopUp: css({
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
          border: `1px solid ${theme.colors.atmo4}`,
          padding: "5px 6px",
        },
      },
    },
  }),
  dialogAction: css({
    justifyContent: "center",
    padding: "6px",
    "& .HvButton-ghostDisabled": {
      color: theme.colors.secondary,
      pointerEvents: "none",
    },
  }),
  editTextAreaStyle: css({
    border: `1px solid ${theme.colors.atmo4}`,
    wordBreak: "break-all",
  }),
  bindingFontStyle: css({
    fontStyle: "italic",
  }),
  dialogbox: css({
    paddingTop:`4px !important`
  })
 
};
const LargeViewModal = (props) => {
  const styling = styles;
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const inputMetaDataDetails = useSelector((state) => state.gatorStore.InputMetadata);
  const { resolve } = metaDataService(inputMetaDataDetails);
  const readOnly = props.readOnly;
  const hasBinding = (item) => item?.isBinding;
  let gatorDataValues = useSelector((state) => state.gatorStore.gatorDataValues);
  const cellData = `${props?.saveGatorTableData?.column?.key}.${props?.saveGatorTableData?.param?.key}`;
  let resolvedValue =  gatorDataValues !== null ? resolve(gatorDataValues[cellData]?.value, {addNullIfNoValue:true}) : null;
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
          <HvTypography variant="label" component="h6">
            {props?.saveGatorTableData?.param?.sourceDisplayName}
          </HvTypography>
        </HvDialogTitle>
        <HvDialogContent className={styling.dialogbox}>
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
              andAccess={readOnly}
              name="body"
              defaultValue={displayDefaultValue}
              rows={6}
            />
          </form>
        </HvDialogContent>
        {!readOnly ? (
          <HvDialogActions className={styling.dialogAction}>
            <HvButtonWrapper {...AccessData.inputPanelAccess}
              andAccess={readOnly}
              className={styling.okBtnStyle}
              type="submit"
              form="dialog-form-gator-table"
              variant="secondaryGhost"
            >
              {t("Buttons.OK")}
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
  readOnly: PropTypes.bool,
  setOpenLargeView: PropTypes.func,
  saveGatorTableData: PropTypes.shape({
    param: PropTypes.object,
    column: PropTypes.object
  })
};

export default React.memo(LargeViewModal);

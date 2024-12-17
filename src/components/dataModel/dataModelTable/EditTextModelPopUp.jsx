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
import { css } from '@emotion/css';
import { taskExecutionStatus } from "@core/enums";
import { OUTPUT, COMPLEX, OBJECT, EMPTY_VAL } from "@core/constants";
import { getParsedValues } from "@core/utilities/dataModelUtilities";
import { updateControlPanelValues } from "@pages/workflowManagement/components/store/workspaceSlice";
import { useDispatch, useSelector } from "react-redux";
import { getAliasesData } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { handleOutputValues } from "@core/utilities/misc";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { HvTextAreaWrapper, HvButtonWrapper } from "@core/controls/Wrappers";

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
      pointerEvents: "none"
    }
  }),
  editTextAreaStyle: css({
    border: `1px solid ${theme.colors.atmo4}`,
    wordBreak: "break-all",
  }),
  bindingFontStyle: css({
    fontWeight: "bold",
    color: theme.colors.secondary_60,
  }),
  contentStyle: css({
    paddingTop: "10px !important"
  })
};
const EditTextModelPopUp = (props) => {
  const styling = styles;
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const nodeStatus = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.nodeStatus
  );

  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const isCanvasLocked = useSelector((store) => store.workspaceStore.isCanvasLocked);
  const isFileEstimationRequired =  useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration?.isFileEstimationRequired ?? false);
  const isReadOnly =
    props?.parameterDetails?.value?.isReadOnly ||
    nodeStatus === taskExecutionStatus.Success ||
    nodeStatus === taskExecutionStatus.Failed ||
    nodeStatus === taskExecutionStatus.Initiated ||
    nodeStatus === taskExecutionStatus.Queued ||
    nodeStatus === taskExecutionStatus.Calculating ||
    props.type === OUTPUT ||
    props?.isVectorGenerated ||
    !props.isEnabled ||
    isCanvasLocked ||
    isViewerRole || props.isProjectArchived;

  let aliaseData = null;
  if(props?.initInputKeys?.isBinding){
    aliaseData = getAliasesData(props?.initInputKeys?.value ,props?.inputMetaDataDetails);
  }

  const displayDefaultValue = () => {
    if (props?.type === OUTPUT) {
      return handleOutputValues(props?.value);
    } else if (props?.valueType === OBJECT) {
      return JSON.stringify(JSON.parse(props?.value), null, 2);
    } else if (props?.initInputKeys?.isBinding) {
      return aliaseData?.sourceValue ?? EMPTY_VAL;
    } else if (props?.value === null) {
      return EMPTY_VAL;
    } else {
      return props?.value;
    }
  };

  return (
    <div>
      <HvDialog
        open={props.showTextModel}
        className={styling.dialogPopUp}
        onClose={() => {
          props.setShowTextModel(false);
        }}
      >
        <HvDialogTitle>
          <HvTypography variant="label" component="h6">
            {props?.displayName}
          </HvTypography>
        </HvDialogTitle>
        <HvDialogContent className={styling.contentStyle}>
          <form
            id="dialog-form"
            onSubmit={(evt) => {
              evt.preventDefault();
              props.setShowTextModel(false);
              const formData = new FormData(evt.target);
              let formValue = formData.get("body").replace(/\n/g, "").trim();
              if (props.valueType === COMPLEX) {
                formValue = formValue.replaceAll(" ", "");
              }
              formValue = getParsedValues(formValue);
              dispatch(
                updateControlPanelValues({
                  groupKey: props.groupKey,
                  parameterKey: props.parameterKey,
                  valueKey: "value",
                  updateKey: "value",
                  keyPath: props?.keyPath + '.value.value',
                  value: formValue,
                  eventType: evt?.type,
                  isFileEstimationRequired: isFileEstimationRequired
                })
              );
            }}
          >
            <HvTextAreaWrapper {...AccessData.editInputPopup}
              accessType={AccessType.readOnly}
              andAccess={isReadOnly || props.isPublished}
              name="body"
              defaultValue={displayDefaultValue}
              rows={6}
            />
          </form>
        </HvDialogContent>
        {!props.isPublished && !isReadOnly && props?.valueType !== OBJECT ? (
          <HvDialogActions className={styling.dialogAction}>
            <HvButtonWrapper {...AccessData.editInputPopup}
              andAccess={isReadOnly || props.isPublished}
              className={styling.okBtnStyle}
              type="submit"
              form="dialog-form"
              variant="secondaryGhost"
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
EditTextModelPopUp.propTypes = {
  isEnabled: PropTypes.bool,
  keyPath: PropTypes.string,
  parameterDetails: PropTypes.object,
  isProjectArchived: PropTypes.bool,
  value: PropTypes.string
};
EditTextModelPopUp.defaultProps = {
  isEnabled: false,
  keyPath: undefined
};
export default React.memo(EditTextModelPopUp);

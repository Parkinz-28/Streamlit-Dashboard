import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { HvButton } from "@hitachivantara/uikit-react-core";
import { Previous } from "@hitachivantara/uikit-react-icons";
import {HvButtonWrapper} from "@core/controls/Wrappers";
import { AccessData } from "@core/controlAccessIds";

const VectorGeneratorActions = (props) => {
  const { t } = useTranslation();
  const isPreviewMode = props.isPreviewMode;

  return (
    <> 
      <HvButton
        id="cancel-btn"
        variant="secondaryGhost"
        onClick={() => props.onCloseVectorGenerator(false)}
      >
        {t("Buttons.Cancel")}
      </HvButton>
      {isPreviewMode && (
        <HvButton
          id="edit-btn"
          startIcon={<Previous />}
          variant="secondaryGhost"
          onClick={() => props.onEditClick()}
        >
          {t("Buttons.Edit")}
        </HvButton>
      )}
      {!isPreviewMode && !props.isCanvasLocked && (
        <HvButton
          id="preview-btn"
          variant="primarySubtle"
          onClick={() => props.onPreviewClick()}
        >
          {t("Buttons.Preview")}
        </HvButton>
      )}
      {!props.isCanvasLocked && !props.executionStatusFlag &&
        <HvButtonWrapper {...AccessData.addParamSec}
          type="submit"
          id={"vector_Generator_submit"}
          variant="primary"
          onClick={() => props.onOKClick()}
        >
          {t("Buttons.InsertValues")}
        </HvButtonWrapper>
      }
    </>
  );
};
VectorGeneratorActions.propTypes = {
  executionStatusFlag: PropTypes.bool,
  isCanvasLocked: PropTypes.bool,
};

export default React.memo(VectorGeneratorActions);

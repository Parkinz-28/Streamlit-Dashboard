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
        {t("Cancel")}
      </HvButton>
      {isPreviewMode && (
        <HvButton
          id="edit-btn"
          startIcon={<Previous />}
          variant="secondaryGhost"
          onClick={() => props.onEditClick()}
        >
          {t("Edit")}
        </HvButton>
      )}
      {!isPreviewMode && !props.isProjectArchived && (
        <HvButton
          id="preview-btn"
          variant="primarySubtle"
          onClick={() => props.onPreviewClick()}
        >
          {t("Preview")}
        </HvButton>
      )}
      {!props.isProjectArchived && !props.executionStatusFlag && !props.isViewerRole &&
        <HvButtonWrapper {...AccessData.addParamSec}
          type="submit"
          id={"vector_Generator_submit"}
          variant="primary"
          onClick={() => props.onOKClick()}
        >
          {t("InsertValues")}
        </HvButtonWrapper>
      }
    </>
  );
};
VectorGeneratorActions.propTypes = {
  executionStatusFlag: PropTypes.bool,
  isProjectArchived: PropTypes.bool,
  isViewerRole: PropTypes.bool,
};

VectorGeneratorActions.defaultProps = {
  executionStatusFlag: false,
  isProjectArchived: false,
  isViewerRole: false,
};
export default React.memo(VectorGeneratorActions);

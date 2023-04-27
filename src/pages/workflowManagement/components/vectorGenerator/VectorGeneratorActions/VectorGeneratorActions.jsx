import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { HvButton } from "@hitachivantara/uikit-react-core";
import { Previous } from "@hitachivantara/uikit-react-icons";

const useStyles = makeStyles((theme) => ({
  editButtonPosition: {
    position: "absolute",
    left: "15px",
    justifyContent: "flex-start",
  },
}));

const VectorGeneratorActions = (props) => {
  const { t } = useTranslation();
  const classes = useStyles();

  const isPreviewMode = props.isPreviewMode;

  return (
    <>
      <div className={classes.editButtonPosition}>
        {isPreviewMode && (
          <HvButton
            startIcon={<Previous />}
            category="ghost"
            onClick={() => props.onEditClick()}
          >
            {t("Edit")}
          </HvButton>
        )}
      </div>
      <HvButton
        category="ghost"
        onClick={() => props.onCloseVectorGenerator(false)}
      >
        {t("Cancel")}
      </HvButton>
      {!isPreviewMode && (
        <HvButton category="ghost" onClick={() => props.onPreviewClick()}>
          {t("Preview")}
        </HvButton>
      )}
      <HvButton
        type="submit"
        id={"data_Binding_submit"}
        category="primary"
        onClick={() => props.onOKClick()}
      >
        {t("OK")}
      </HvButton>
    </>
  );
};
export default VectorGeneratorActions;

import React from "react";
import { useState } from "react";
import { ICONS } from "@assets/icons/icons";
import { useTranslation } from 'react-i18next';
import { AccessData } from "@core/controlAccessIds";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { useSelector } from 'react-redux';
import FormulasWindow from "@components/formulaDialog/FormulasWindow";
import PropTypes from "prop-types";
import { css } from '@emotion/css';
import { theme } from "@hitachivantara/uikit-react-core";

const styles = {
  autoBindButton: css({
    margin: "0px 10px 0px 10px",
    border: `1px solid ${theme.colors.secondary}`
  }),
  formulaButtonStyleGenerated: css({
    color: theme.colors.primary ,
    border: `1px solid ${theme.colors.primary}`,
    backgroundColor: theme.colors.neutral_20 ,
  }),
  formulaButtonStyleNotGenerated: css({
    color:  "",
    border: `1px solid ${theme.colors.secondary}`,
    backgroundColor:  "",
  }),
  formulaIconStyle: css({
    margin: "0px 10px",
  }),
}

function AutoBindAndFormulas({
  readOnly,
  autoBindClickHandler,
}) {

  const InputMetadata = useSelector((state) => state.gatorStore.InputMetadata);
  const isFormulaGenerated = InputMetadata?.formulas?.parameters?.length;

  const { t } = useTranslation();
  const classes = styles;

  const [openFormulaDialog, setOpenFormulaDialog] = useState(false);


  const handleFormulasButtonClick = () => {
    setOpenFormulaDialog(true)
  }

  return (
    <>
      <HvButtonWrapper {...AccessData.inputPanelAccess}
        id="autoBind-gators"
        onClick={() => autoBindClickHandler()}
        variant="secondarySubtle"
        className={classes.autoBindButton}
        startIcon={<img alt="" src={ICONS.AUTOBIND} />}
      >
        {t("AutoBind")}
      </HvButtonWrapper>
      <HvButtonWrapper {...AccessData.inputPanelAccess}
        id="formula-btn"
        onClick={handleFormulasButtonClick}
        variant="secondarySubtle"
        className={isFormulaGenerated? classes.formulaButtonStyleGenerated : classes.formulaButtonStyleNotGenerated}
        startIcon={
          <img
            alt=""
            src={
              isFormulaGenerated
                ? ICONS.FORMULAICONEXECUTED
                : ICONS.FORMULAICON
            }
            className={classes.formulaIconStyle}
          />
        }
      >
        {t("Formulas")}
      </HvButtonWrapper>
      {openFormulaDialog && (
        <FormulasWindow
          formulaWindowDisplay={openFormulaDialog}
          updateFormulaWindowDisplay={setOpenFormulaDialog}
          metaData={InputMetadata}
          readOnly={readOnly}
        />
      )}
    </>
  )
}

export default React.memo(AutoBindAndFormulas);

AutoBindAndFormulas.propTypes = {
  readOnly: PropTypes.bool,
  autoBindClickHandler: PropTypes.func
}
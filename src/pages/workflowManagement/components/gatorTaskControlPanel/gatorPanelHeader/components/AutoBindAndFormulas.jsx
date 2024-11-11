import React from "react";
import { useState } from "react";
import { ICONS } from "@assets/icons/icons";
import { useTranslation } from 'react-i18next';
import { makeStyles } from '@mui/styles';
import { AccessData } from "@core/controlAccessIds";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { useSelector } from 'react-redux';
import FormulasWindow from "@components/formulaDialog/FormulasWindow";
import PropTypes from "prop-types";

const useStyles = makeStyles((theme) => ({
  autoBindButton: {
    margin: "0px 10px 0px 10px",
    border: `1px solid ${theme.hv.palette.accent.acce1}`
  },
  formulaButtonStyle: ({ isFormulaGenerated }) => ({
    color: isFormulaGenerated ? theme.hv.palette.accent.acce2 : "",
    border: isFormulaGenerated ? `1px solid ${theme.hv.palette.accent.acce2}` : `1px solid ${theme.hv.palette.accent.acce1}`,
    backgroundColor: isFormulaGenerated ? theme.hv.palette.semantic.sema7 : "",
  }),
  formulaIconStyle: {
    margin: "0px 10px",
  },
}))

function AutoBindAndFormulas({
  readOnly,
  autoBindClickHandler,
}) {

  const InputMetadata = useSelector((state) => state.gatorStore.InputMetadata);
  const isFormulaGenerated = InputMetadata?.formulas?.parameters?.length;

  const { t } = useTranslation();
  const classes = useStyles({ isFormulaGenerated });

  const [openFormulaDialog, setOpenFormulaDialog] = useState(false);


  const handleFormulasButtonClick = () => {
    setOpenFormulaDialog(true)
  }

  return (
    <>
      <HvButtonWrapper {...AccessData.inputPanelAccess}
        id="autoBind-gators"
        onClick={() => autoBindClickHandler()}
        variant="secondary"
        className={classes.autoBindButton}
        startIcon={<img alt="" src={ICONS.AUTOBIND} />}
      >
        {t("AutoBind")}
      </HvButtonWrapper>
      <HvButtonWrapper {...AccessData.inputPanelAccess}
        id="formula-btn"
        onClick={handleFormulasButtonClick}
        variant="secondary"
        className={classes.formulaButtonStyle}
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
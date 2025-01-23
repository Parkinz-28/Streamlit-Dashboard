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
  formulaButtonStyleGenerated: css({
    backgroundColor: theme.colors.neutral_20 ,
  }),
  formulaIconStyle: css({
    margin: "0px 10px",
  }),
  buttonIcon: css({
    "& .HvButton-startIcon":{
      minWidth:"32px",
    },
  })
}

function AutoBindAndFormulas({
  readOnly,
  autoBindClickHandler,
}) {

  const InputMetadata = useSelector((state) => state.gatorStore.InputMetadata);
  const isFormulaGenerated = InputMetadata?.formulas?.parameters?.length;
  const isFormulasRequired = useSelector((state) => state.gatorStore.additionalConfData?.isFormulasRequired);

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
        variant="secondaryGhost"
        startIcon={<img alt="" src={ICONS.AUTOBIND} />}
        className={classes.buttonIcon}
      >
        {t("ControlPanel.AutoBind")}
      </HvButtonWrapper>
      {isFormulasRequired !== false && (
        <>
          <HvButtonWrapper {...AccessData.inputPanelAccess}
            id="formula-btn"
            onClick={handleFormulasButtonClick}
            variant={isFormulaGenerated? "primaryGhost":"secondaryGhost"}
            className={isFormulaGenerated? `${classes.formulaButtonStyleGenerated} ${classes.buttonIcon}` : classes.buttonIcon}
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
            {t("Global.Formulas")}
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
      )}
    </>
  )
}

export default React.memo(AutoBindAndFormulas);

AutoBindAndFormulas.propTypes = {
  readOnly: PropTypes.bool,
  autoBindClickHandler: PropTypes.func
}
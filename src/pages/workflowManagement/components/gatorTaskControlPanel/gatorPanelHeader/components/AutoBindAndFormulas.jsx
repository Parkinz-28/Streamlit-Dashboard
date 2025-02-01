import React from "react";
import { useState, useEffect } from "react";
import { ICONS } from "@assets/icons/icons";
import { useTranslation } from 'react-i18next';
import { AccessData } from "@core/controlAccessIds";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { useSelector } from 'react-redux';
import FormulasWindow from "@components/formulaDialog/FormulasWindow";
import PropTypes from "prop-types";
import { css } from '@emotion/css';
import { theme } from "@hitachivantara/uikit-react-core";
import { Function } from "@hitachivantara/uikit-react-icons";
function AutoBindAndFormulas({
  readOnly,
  autoBindClickHandler,
  isInputsHasAnyValidationErrors
}) {

  const styles = {
    formulaButtonStyleGenerated: css({
      backgroundColor: theme.colors.neutral_20,
    }),
    buttonIcon: css({
      "& .HvButton-startIcon": {
        minWidth: "32px",
      },
    }),
    responsiveButton: css({
      "@media (max-width: 1300px)": {
        ".buttonText": {
          display: "none"
        }
      }
    }),
    buttonText: css({
      display: "inline"
    })
  }

  const InputMetadata = useSelector((state) => state.gatorStore.InputMetadata);
  const isFormulaGenerated = InputMetadata?.formulas?.parameters?.length;
  const isFormulasRequired = useSelector((state) => state.gatorStore.additionalConfData?.isFormulasRequired);

  const { t } = useTranslation();
  const classes = styles;

  const [openFormulaDialog, setOpenFormulaDialog] = useState(false);
  const [isIconOnly, setIsIconOnly] = useState(isInputsHasAnyValidationErrors && window.innerWidth < 1300);

  // Function to update the state based on screen width
  const handleResize = () => {
    isInputsHasAnyValidationErrors && setIsIconOnly(window.innerWidth < 1300);
  };

  // Set up event listener for screen resize 
  useEffect(() => {
    window.addEventListener("resize", handleResize);
    isInputsHasAnyValidationErrors && handleResize();
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [isInputsHasAnyValidationErrors]);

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
        className={`${classes.buttonIcon} ${isInputsHasAnyValidationErrors && classes.responsiveButton}`}
        onlyIcon={isIconOnly}
        title={t("ControlPanel.AutoBind")}
      >
        <span className={`${classes.buttonText} buttonText`}>{t("ControlPanel.AutoBind")}</span>
      </HvButtonWrapper>
      {isFormulasRequired !== false && (
        <>
          <HvButtonWrapper {...AccessData.inputPanelAccess}
            id="formula-btn"
            onClick={handleFormulasButtonClick}
            variant={isFormulaGenerated ? "primaryGhost" : "secondaryGhost"}
            className={isFormulaGenerated ? `${classes.formulaButtonStyleGenerated} ${classes.buttonIcon} ${isInputsHasAnyValidationErrors && classes.responsiveButton}` : `${classes.buttonIcon} ${isInputsHasAnyValidationErrors && classes.responsiveButton}`}
            onlyIcon={isIconOnly}
            title={t("Global.Formulas")}
            startIcon={
              <Function
                color={isFormulaGenerated && theme.colors.primary}
              />
            }
          >
            <span className={`${classes.buttonText} buttonText`}>{t("Global.Formulas")}</span>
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
  autoBindClickHandler: PropTypes.func,
  isInputsHasAnyValidationErrors: PropTypes.bool
}
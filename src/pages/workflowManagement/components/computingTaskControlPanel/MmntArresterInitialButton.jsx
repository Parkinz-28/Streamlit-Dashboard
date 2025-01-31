import React from 'react';
import { HvTypography } from "@hitachivantara/uikit-react-core";
import { ICONS } from "@assets/icons/icons";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import MmntArresterButtonComp from './MmntArresterButtonComp';
import {
  INDEX_MATCH
} from "@core/constants";
import { useSelector } from "react-redux";
import useControlPermissionService from '@core/controls/useControlPermissionService';
import { AccessData } from '@core/controlAccessIds';
import { css } from '@emotion/css';
import useCanvasLocked from '@customHooks/useCanvasLocked';

const styles ={
  buttonsWrapper: css({
    display: "flex",
    width: "98%",
    justifyContent: "center",
    marginRight: "10px",
    alignItems: "center",
    flexFlow: "column",
  }),
  buttonsHeight: css({
    height: "89%",
  }),
  tableIcon: css({
    marginLeft: 8,
    marginRight: 8,
  }),
  warningMsgStyle: css({
    paddingTop: 20
  }),
};

const MmntArresterInitialButton = ({
    panelToggle,
    modelData,
    onAddParameterClick,
    onGenerateTableClick,
  }) => {
    const { t } = useTranslation();
    const { isCanvasLocked } = useCanvasLocked();
    const { getControlPermission }=useControlPermissionService();
    const hasAccess = getControlPermission(AccessData.arresterTableAccess.accessId) && !isCanvasLocked;
    const additionalConfiguration = useSelector((state) => state?.workspaceStore?.canvas?.selectedNode?.additional_configuration);

    const classes = styles;
    const isAddParameterButtonVisible = additionalConfiguration?.isAddParameterButton || modelData.input === null;
    const isGenerateTableButtonVisible = !!additionalConfiguration?.arresterConfiguration;

    const tableIconAlt = isCanvasLocked ? t("ArchivedTableIconAlt") : t("ActiveTableIconAlt");
    const tableIconSrc = isCanvasLocked || !hasAccess ? ICONS.TABLE : ICONS.BLUEARRESTERTABLE;
    const indexMatchType = additionalConfiguration?.ControlPanelType === INDEX_MATCH;
    const noPossibleSources = useSelector((state) =>  state.workspaceStore?.canvas?.selectedNode?.possibleSources?.length === 0) && isAddParameterButtonVisible ;
    const isDisabled = !hasAccess || noPossibleSources;

    let buttonProps;
      switch (true) {
        case isAddParameterButtonVisible:
          buttonProps = {
          id: "MMnT-add-parameter",
          category: "primarySubtle",
          onClick: onAddParameterClick,
          iconSrc: isDisabled ? ICONS.MMnTCONTROL_PANEL_DISABLED_ICON : ICONS.MMnTCONTROL_PANEL_ICON,
          iconAlt: t("AddParameterIconAlt"),
          label: t("Buttons.AddParameters"),
          disabled: isDisabled
        };
         break;
        case isGenerateTableButtonVisible:
          buttonProps = {
          id: "generate-table-btn",
          category: "primarySubtle",
          disabled: !hasAccess,
          onClick: onGenerateTableClick,
          iconSrc: tableIconSrc,
          iconAlt: t("GenerateTableIconAlt"),
          startIcon: (
            <img className={classes.tableIcon}
              alt={tableIconAlt}
              src={tableIconSrc}
            />
          ),
          label: t("Buttons.GenerateTable")
        };
         break;
        case indexMatchType :
          buttonProps = {
          id: "Index-Match-parameter",
          category:"primarySubtle",
          onClick: onAddParameterClick,
          iconSrc: isDisabled ? ICONS.NOPARAMETERS : ICONS.NO_PARAMETER_BLUE,
          iconAlt: t("AddParameterIconAlt"),
          label: t("Buttons.AddParameters"),
          disabled: isDisabled,
        };
          break;
        default:
          buttonProps = null;
      }
    return (
      <div className={`${classes.buttonsWrapper} ${panelToggle && classes.buttonsHeight}`}>
        {buttonProps && <MmntArresterButtonComp {...buttonProps} />}
        { noPossibleSources && (
          <HvTypography className={classes.warningMsgStyle} variant="placeholderText">
            {t("Global.SourcesErrorMsg")}
          </HvTypography>
        )}
      </div>
    );
  };

  MmntArresterInitialButton.propTypes = {
    panelToggle: PropTypes.bool.isRequired,
    modelData: PropTypes.object,
    onAddParameterClick: PropTypes.func.isRequired,
    onGenerateTableClick: PropTypes.func.isRequired
  };

  export default MmntArresterInitialButton;
import { ICONS } from '@assets/icons/icons';
import metaDataService from '@core/utilities/metaDataService';
import React from 'react';
import { sourceNodeDetails, convertBindingValueToString } from '@core/utilities/misc';
import { getAliasesData } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { replaceNulltoItalic } from "@core/utilities/dataModelUtilities";
import { useSelector } from "react-redux";
import { HvTooltip, HvTypography, theme } from '@hitachivantara/uikit-react-core';
import { css } from '@emotion/react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

const styling = {
  bindingBtnStyle: css({
    textDecoration: "none",
    height: 30,
    display: "flex",
    alignContent: "center",
    flexWrap: "wrap",
    marginRight: "4px",
    fontSize: "large",
    color: theme.colors.primary,
    minWidth: "1px",
    "&:hover": {
      backgroundColor: "unset"
    }
  }),
  tooltipStyle: css({
    maxHeight: 220,
    overflow: "auto !important",
    maxWidth: 450
  }),
  binding_icon: css({
    maxWidth:"none"
  })
}

function BoundIcon({ value, inputMetadata, hideTooltip, tooltipContainerId }) {

  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
  const { isSourceNodeDeleted, isSourceParamDeleted } = metaDataService(inputMetadata);
  const { t } = useTranslation();

  // get the completed bounded path
  const tooltipText = () => {
    const result = sourceNodeDetails(value, workSpaceNodes, inputMetadata);
    const aliaseData = getAliasesData(value, inputMetadata);
    const resolvedValue = convertBindingValueToString(aliaseData?.sourceValue);

    let nodeName = result?.data?.label;
    const unit = aliaseData?.sourceValue === null ? "" : aliaseData?.sourceUnit;
    let paramPath = aliaseData?.sourcePath || aliaseData?.name || aliaseData?.path;

    if (isSourceNodeDeleted(value)) {
      nodeName = t("ControlPanel.DeletedSource");
    } else if (isSourceParamDeleted(value)) {
      paramPath = t("ControlPanel.DeletedParameter");
    }

    return `${nodeName}.${paramPath}(${resolvedValue} ${unit})`;
  };

  // red or blue "&" ampersand icon based on wheether the binding has some errors or not
  const icon = isSourceNodeDeleted(value) || isSourceParamDeleted(value) ? ICONS.AMPERSAND_RED : ICONS.AMPERSAND;

  return (
    hideTooltip 
      ? <img alt="binded-value" src={icon} />
      : <HvTooltip
          containerId={tooltipContainerId}
          className={styling.bindingBtnStyle}
          title={
            <HvTypography className={styling.tooltipStyle} dangerouslySetInnerHTML={{ __html: (replaceNulltoItalic(tooltipText())) }} />
          }
        >
          <img className={styling.binding_icon} alt="binded-value" src={icon} />
        </HvTooltip>
  );

};

BoundIcon.propTypes = {
  value: PropTypes.string,
  inputMetadata: PropTypes.object,
  hideTooltip: PropTypes.bool,
  tooltipContainerId: PropTypes.string,
};

export default React.memo(BoundIcon);
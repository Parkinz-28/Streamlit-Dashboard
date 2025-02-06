import React from "react";
import { taskNodeTypes } from "@core/enums";
import {
  HvTypography,
  HvTooltip,
  HvLabel,
  HvOverflowTooltip,
} from "@hitachivantara/uikit-react-core";
import {
  MIN_CHAR_INPUT_LIMIT_DMT,
  EMPTY_VAL,
  NULL,
  CONTROL_PANEL_ID
} from "@core/constants";
import { ICONS } from "@assets/icons/icons";
import { convertBindingValueToString, sourceNodeDetails } from "@core/utilities/misc";
import { getAliasesData } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { useSearchParams } from 'react-router-dom';
import { setSelectedNodeDetails,setControlPanelDirty } from "@pages/workflowManagement/components/store/workspaceSlice";
import { setAggregatorPanelDirty } from "@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice";
import useConfirmationService from "@core/utilities/useConfirmationService";
import { useSelector, useDispatch } from 'react-redux';
import useSelectorRef from "@core/utilities/useSelectorRef";
import EditDataBindingPopup from "@components/dataModel/dataBinding/EditDataBindingPopup";
import { css } from '@emotion/css';
import PropTypes from "prop-types";

const styles = {
  tooltipStyle: css({
    maxHeight: 220,
    overflow: "auto !important",
    maxWidth: 450,
  }),
  bindingStyleIntegrator: css({
    width: "100%",
    background: "none",
    paddingTop: 0,
    height: 32,
    maxWidth: "none",
  }),
  overflowTool: css({
    marginTop: "7px",
    width: 100,
    marginRight: 5,
    marginLeft: 5,
    fontSize: "12px",
    lineHeight: "16px",
    fontWeight: "bolder",
  }),
  guiunitTooltip: css({
    textAlign: "center"
  }),
  bindingParam: css({
    alignItems: "center",
    fontWeight: 400,
    display: "flex",
    fontStyle: "normal",
    width: "max-content",
    minWidth: 57,
    marginRight: "5px",
    /*
    The below number is calculated by assuming 0.6em as average character width * 4 characters.
    4 characters is a good number to make most of the gui units to display in a nice way.
    */
    maxWidth: "2.4em",
    justifyContent: "left",
    overflow: "hidden",
    textOverflow: "ellipsis",
    boxSizing: "border-box",
    whiteSpace: "nowrap",
    flex: "auto",
    alignSelf: "stretch",
  }),
}

function BindingCellRender({
  nodeType,
  displayEdit,
  param,
  cellKey,
  readOnly,
  getBindingButtonStyle,
  getBindingStyle,
  getEmptyBoundedValueStyle,
  handleBindingRightClick,
  anchorEl,
  setAnchorEl,
  setOpenDataBindingDialog,
  onDeleteBindingHandler
 }) {

  const classes = styles;
  const dispatch = useDispatch();
  const { displayDefaultConfirmation } = useConfirmationService();

  const [, setSearchParams] = useSearchParams();

  const data = useSelector((state) => state.gatorStore.gatorDataValues ? state.gatorStore.gatorDataValues[cellKey] : null);
  const inputMetaDataDetails = useSelector((state) => state.gatorStore.InputMetadata);
  const isAggregatorPanelDirtyRef = useSelectorRef((state) => state.gatorStore.IsAggreInputDirty);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);

  const onEditBindingHandler = () => {
    setOpenDataBindingDialog(true);
  };

  //get the completed bounded path
  const boundedPath = (item) => {
    const result = sourceNodeDetails(item, workSpaceNodes, inputMetaDataDetails);
    const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);

    const value = convertBindingValueToString(aliaseData?.sourceValue);
    const hasValue = value === EMPTY_VAL ? "" : aliaseData?.sourceUnit
    const displayName = aliaseData?.name || 
    (aliaseData?.columnSourceDisplayName !== NULL && aliaseData?.columnSourceDisplayName ? aliaseData.columnSourceDisplayName : '') + 
    (aliaseData?.sourceParamDisplayName ? (aliaseData?.columnSourceDisplayName !== NULL ? `.${aliaseData.sourceParamDisplayName}` : aliaseData.sourceParamDisplayName) : '');
    return `${result?.data?.label}.${displayName}(${value} ${hasValue})`;
  };

  //get bounded values
  const boundedValue = (item) => {
    if (item?.isVectorGenerated) {
        return item?.value;
    }
    let outPut;
    const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
    outPut = convertBindingValueToString(aliaseData?.sourceValue);
    return outPut;
  };

  const handleBindButtonNavigation = (selectedNodeData) => {
    setSearchParams({
        expand: selectedNodeData?.data?.label?.toLowerCase(),
        id: selectedNodeData?.data?.id
    });
    dispatch(setSelectedNodeDetails(selectedNodeData));
    dispatch(setAggregatorPanelDirty(false));
    dispatch(setControlPanelDirty(false));
  };

  const handleBindValueNavigation = (e, item) => {
      const selectedNodeData = sourceNodeDetails(item, workSpaceNodes, inputMetaDataDetails);

      if (isAggregatorPanelDirtyRef.current) {
          displayDefaultConfirmation({
              message: "Global.AggregatorDirtyWarningMsg",
              onSubmitCallBackFn: () => handleBindButtonNavigation(selectedNodeData)
          });
      } else {
        handleBindButtonNavigation(selectedNodeData);
      }
  };

  return (
    <>
      {nodeType !== taskNodeTypes.integrator && (
        <HvTooltip
          containerId={CONTROL_PANEL_ID}
          className={getBindingButtonStyle()}
          title={
            <HvTypography className={classes.tooltipStyle}>
              {boundedPath(data)}
            </HvTypography>
          }
        >
          <HvTypography
            onClick={(e) => handleBindValueNavigation(e, data)}
            onContextMenu={(event) => {
              if (!readOnly) {
                handleBindingRightClick(event, data, cellKey, param);
              }
            }}
          >
            <img alt="binded-value" src={ICONS.AMPERSAND} />
          </HvTypography>
        </HvTooltip>
      )}
      <HvTooltip
        containerId={CONTROL_PANEL_ID}
        title={
          boundedValue(data)?.toString().length >
            MIN_CHAR_INPUT_LIMIT_DMT ? (
            <HvTypography className={classes.tooltipStyle}>
              {boundedValue(data)}
            </HvTypography>
          ) : ""
        }
      >
        <HvTypography
          variant={nodeType !== taskNodeTypes.integrator && "link"}
          className={`
            ${getBindingStyle()}
            ${getEmptyBoundedValueStyle(boundedValue(data))}
            ${nodeType === taskNodeTypes.integrator && classes.bindingStyleIntegrator}
          `}
        >
          <HvOverflowTooltip
            tooltipsProps={{containerId:`${CONTROL_PANEL_ID}`}}
            open={false}
            className={classes.overflowTool}
            data={boundedValue(data)}
          />
          <HvLabel
            className={classes.bindingParam}
            label={
              <HvOverflowTooltip data={param.guiunit} placement="top" className={classes.guiunitTooltip} />
            }
          ></HvLabel>
        </HvTypography>
      </HvTooltip>

      <EditDataBindingPopup
          anchorEl={anchorEl}
          displayEdit ={displayEdit}
          setAnchorEl={setAnchorEl}
          onEdit={onEditBindingHandler}
          onDelete={onDeleteBindingHandler}
      />
    </>
  )
}

export default React.memo(BindingCellRender)

BindingCellRender.propTypes = {
  nodeType: PropTypes.string,
  param: PropTypes.object,
  cellKey: PropTypes.string,
  readOnly: PropTypes.bool,
  getBindingButtonStyle: PropTypes.func,
  getBindingStyle: PropTypes.func,
  getEmptyBoundedValueStyle: PropTypes.func,
  handleBindingRightClick: PropTypes.func,
  anchorEl: PropTypes.object,
  setAnchorEl: PropTypes.func,
  setOpenDataBindingDialog: PropTypes.func,
  onDeleteBindingHandler: PropTypes.func,
  displayEdit: PropTypes.bool
}
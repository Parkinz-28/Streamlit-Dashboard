import React from "react";
import {
  HvTypography,
  HvGrid,
  HvInput,
  HvTooltip,
} from "@hitachivantara/uikit-react-core";
import { defaultAppStyles } from "core/themes/defaultAppStyles";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import { DropRightXS } from "@hitachivantara/uikit-react-icons";
import { PARAMETER, MIN_CHAR_OUTPUT_LIMIT_DMT, EMPTY_VAL } from "../../core/constants";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { Down } from "@hitachivantara/uikit-react-icons";
import { taskExecutionStatus } from "../../core/enums";
import EditTextModelPopUp from "./dataModelTable/EditTextModelPopUp";
import { useSelector } from "react-redux";
import {
  handleOutputValues,
  objectFilteringAndSorting,
} from "core/utilities/dataModelUtilities";

import useOutputDataModel from "./useOutputDataModel";
import useStyles from "./dataModelTable/styles";
import OutputGroup from "./dataModelTable/OutputGroup";

function OutputDataModelTable(props) {
  const { t } = useTranslation();

  const {
    updateModelJson,
    showTextModel,
    handleEditTextClick,
    handleCancelDialog,
    editInputInfo,
    setShowTextModel,
    parameter,
    updateValue,
    setTempText,
    selectedTaskNodeDetails,
    OutputGroups,
  } = useOutputDataModel(props);

  const nodeStatus = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.nodeStatus
  );
  const currentExecutingStatus =
    (nodeStatus === taskExecutionStatus.Initiated ||
      nodeStatus === taskExecutionStatus.Queued ||
      props.executionStatus === taskExecutionStatus.Calculating) &&
    !props.aggregatorPanel;
  const styling = useStyles();
  const appStyles = defaultAppStyles();

  /**
   * To Process API data from Object to Array
   */

  const getAccordion = () => {
    if (OutputGroups) {
      return Object.entries(OutputGroups)
      .filter(([itemKey, item]) => item.type === "Group")
      .sort(([a,aitem], [b,bitem]) => aitem.order - bitem.order)
      .map(([groupKey, group]) => {
        return (
          <OutputGroup key={groupKey} groupKey={groupKey} groupDetails={group} />
        );
      });
    }
  };

  const parameterDisplay = (groupKey) => {
    const groupDetails = objectFilteringAndSorting(
      selectedTaskNodeDetails?.Output[groupKey]
    );
    return Object.keys(groupDetails).map((parameterKey) => {
      const parameterDetails =
        selectedTaskNodeDetails?.Output[groupKey][parameterKey];
      return (
          <HvGrid
            item
            md={12}
            lg={12}
            xl={12}
            spacing={0}
            className={styling.accordionSummaryStyle}
          >
            <div
              style={{
                flex: "auto",
                paddingLeft: 23,
                "& .HvTypography-normalText": {
                  width: 170,
                },
              }}
            >
              <HvTooltip
                title={
                  <HvTypography>{parameterDetails?.description}</HvTypography>
                }
                placement="top-start"
              >
                <HvTypography
                  id={parameterKey}
                  variant={props.outputToggle ? "disabledText" : ""}
                >
                  {parameterDetails?.displayName}
                </HvTypography>
              </HvTooltip>
            </div>

            <div>
              <HvTooltip
                title={
                  parameterDetails?.value?.value?.toString()?.length >
                  MIN_CHAR_OUTPUT_LIMIT_DMT ? (
                    <HvTypography>
                      {parameterDetails?.value?.value}
                    </HvTypography>
                  ) : (
                    ""
                  )
                }
              >
                <div>
                  <HvInput
                    id={parameterKey + "-output"}
                    value={parameterDetails?.value?.value}
                    className={`${
                      !("guiunit" in parameter)
                        ? styling.singleOutTextbox
                        : styling.outputProperty} ${ parameterDetails?.value?.value === EMPTY_VAL ? styling.fontItalicStyle : ""}`
                    }
                    disableClear={true}
                    readOnly={true}
                    classes={
                      props.outputToggle
                        ? { input: styling.calculatedoutputStyle }
                        : { input: styling.outputStyle }
                    }
                    output-toggle={props.outputToggle}
                    endAdornment={
                      <DropRightXS
                        className={styling.inputEditIconStyle}
                        onClick={() => {
                          handleEditTextClick();
                        }}
                      />
                    }
                  ></HvInput>
                </div>
              </HvTooltip>
            </div>

            <div
              className={`${styling.textboxUnit} ${
                props.isIntregrator ? styling.textboxUnitAgg : ""
              }`}
            >
              <HvTooltip
                title={
                  <HvTypography>
                    {parameterDetails?.guiunit?.value}
                  </HvTypography>
                }
              >
                <HvTypography
                  id={parameterKey + "-guiunit"}
                  className={styling.outputArea}
                  nowrap={"true"}
                  variant={`${!props.outputToggle ? "disabledText" : ""}`}
                >
                  {parameterDetails?.guiunit?.value}
                </HvTypography>
              </HvTooltip>
            </div>
          </HvGrid>
      );
    });
  };

  return (
    <>
      {getAccordion()}
    </>
  );
}

export default React.memo(OutputDataModelTable);

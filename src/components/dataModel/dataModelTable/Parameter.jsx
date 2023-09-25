import {
  HvButton,
  HvGrid,
  HvInput,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Caution } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "assets/icons/icons";
import useStyles from "./styles";
import { updateControlPanelValues } from "pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import { defaultAppStyles } from "core/themes/defaultAppStyles";
import {
  AC_DC_ARRESTOR_GROUP_IDS,
  CONFIG_TYPE,
  MCP_CREEPAGE_GROUP_ID,
  MMT_TASKID,
  OBJECT,
} from "core/constants";
import { InputAdornment } from "@mui/material";
import { useTranslation } from "react-i18next";
import { orderSelectedObject } from "core/utilities/arresterTableUtilities";
import ParameterInputDisplay from "./ParameterInputDisplay";
import CheckBoxControl from "./CheckBoxControl";
import DropDownControl from "./DropDownControl";
import { taskExecutionStatus } from "core/enums";
import useParameterInputDisplay from "./useParameterInputDisplay";
import ArresterTable from "pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/ArresterTable";

function Parameter(props) {
  const styling = useStyles();
  const appStyles = defaultAppStyles();
  const {
    groupKey,
    parameterKey,
    isIntregrator,
    isProjectArchived,
    outputToggle,
    aggregatorPanel,
    type,
    taskId,
  } = props;
  const studyResourceGroupId = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode?.nodeDetails?.data
        ?.study_resource_group_id
  );
  const parameterDetails = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode.Input.Input_jsonb[groupKey][
        parameterKey
      ]
  );
  const InputValue =
    parameterDetails?.value?.value_type === OBJECT
      ? orderSelectedObject(parameterDetails?.value?.value)
      : parameterDetails?.value?.value;

  const checkBoxDisplay =
    parameterDetails[parameterKey] !== undefined
      ? parameterKey
      : `${parameterKey}cb`;
  const datDisplay = Object.keys(parameterDetails)
    .filter((e) => e.endsWith("dat"))
    .pop();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const {
    handleArresterBtnClick,
    openArrester,
    handleArresterTableDialogPopup,
    setSearchParams,
    loading
  } = useParameterInputDisplay(props);

  const getToolTip = (errorMessages) => {
    return (
      <div>
        <div className={styling.headerStyles}>
          <Caution />
          <HvTypography variant="xsTitle">Data Validation</HvTypography>
        </div>
        {errorMessages.map((e) => (
          <div className={styling.bodyStyles}>
            <HvTypography
              style={{ color: "#CC0000" }}
              className={styling.bodyTextStyles}
            >
              {e}
            </HvTypography>
          </div>
        ))}
      </div>
    );
  };

  const nodeStatus = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.nodeStatus
  );

  const readOnly =
    nodeStatus === taskExecutionStatus.Success ||
    nodeStatus === taskExecutionStatus.Failed;
  const currentExecutingStatus =
    nodeStatus === taskExecutionStatus.Initiated ||
    nodeStatus === taskExecutionStatus.Queued ||
    nodeStatus === taskExecutionStatus.Calculating;

  return (
    <HvGrid container spacing={0}>
      <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        spacing={0}
        className={styling.accordionSummaryStyle}
        data-error={
          parameterDetails?.errors && parameterDetails?.errors?.length > 0
            ? true
            : false
        }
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
            title={<HvTypography>{parameterDetails?.description}</HvTypography>}
            placement="top-start"
          >
            <HvTypography
              id={parameterDetails?.displayName}
              style={{ width: "fit-content" }}
            >
              {parameterDetails?.displayName}
            </HvTypography>
          </HvTooltip>
        </div>
        {parameterDetails[checkBoxDisplay]?.ui_type === "Checkbox" && (
          <div
            className={`${
              !("guiunit" in parameterDetails) && !("value" in parameterDetails)
                ? styling.checkBox
                : styling.checkBoxProperty
            }`}
          >
            <CheckBoxControl
              groupKey={groupKey}
              parameterKey={parameterKey}
              checkBoxDisplay={checkBoxDisplay}
              defaultValue={parameterDetails[checkBoxDisplay]?.value}
              currentExecutingStatus={currentExecutingStatus}
              readOnly={readOnly}
            ></CheckBoxControl>
          </div>
        )}
        {datDisplay ? (
          <div
            className={
              !("guiunit" in parameterDetails) && !("value" in parameterDetails)
                ? styling.singleDropDown
                : styling.dropdownProperty
            }
          >
            <DropDownControl
              groupKey={groupKey}
              parameterKey={parameterKey}
              valueKey={datDisplay}
              selectedDropDownValue={parameterDetails[datDisplay]?.value}
              dropDownOptions={parameterDetails[datDisplay]?.options}
              readOnly={readOnly}
              currentExecutingStatus={currentExecutingStatus}
              isEnabled={!parameterDetails[datDisplay]?.isEnabled}
            />
          </div>
        ) : (
          parameterDetails[parameterKey] &&
          parameterDetails[parameterKey]?.ui_type === "Dropdown" &&
          (groupKey !== "general_inputs" &&
          !AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId) &&
          parameterDetails?.valueKey !== CONFIG_TYPE &&
          !MCP_CREEPAGE_GROUP_ID?.includes(studyResourceGroupId) ? (
            <div
              className={
                (!("guiunit" in parameterDetails) &&
                  !("value" in parameterDetails)) ||
                ("guiunit" in parameterDetails &&
                  !("value" in parameterDetails))
                  ? styling.singleDropDown
                  : styling.dropdownProperty
              }
            >
              <DropDownControl
                groupKey={groupKey}
                parameterKey={parameterKey}
                valueKey={"guiunit"}
                selectedDropDownValue={parameterDetails["guiunit"]?.value}
                dropDownOptions={parameterDetails["guiunit"]?.options}
                readOnly={readOnly}
                currentExecutingStatus={currentExecutingStatus}
                isEnabled={!parameterDetails["guiunit"]?.isEnabled}
              />
            </div>
          ) : (
            <div
              className={
                !AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId)
                  ? styling.configTypeDropdownMCPCreep
                  : styling.textboxDropdownArrester
              }
            >
              <HvButton
                id={parameterKey + "-blueHighlightButton1"}
                category="ghost"
                readOnly={false}
                disabled={false}
                focusVisibleClassName={appStyles.bindingButtonShadowStyles}
                className={
                  groupKey === t("GENERAL_INPUTS") &&
                  AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId)
                    ? styling.tableIconStyle
                    : ""
                }
                startIcon={
                  groupKey === t("GENERAL_INPUTS") &&
                  AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId) && (
                    <img src={ICONS.BLUEARRESTERTABLE}></img>
                  )
                }
                onClick={() => {
                  handleArresterBtnClick(
                    t("Arrester_Table_First_Step")
                  )
                }}
              ></HvButton>
              <HvTypography
                id={parameterKey + "-dropdownArrester"}
                nowrap={true}
                className={styling.dropdownArresterStyle}
              >
                {parameterDetails?.guiunit
                  ? parameterDetails[parameterKey]?.value +
                    " " +
                    parameterDetails?.guiunit?.value
                  : parameterDetails[parameterKey]?.value}
              </HvTypography>
            </div>
          ))
        )}
        <ParameterInputDisplay
          groupKey={groupKey}
          parameterKey={parameterKey}
          defaultValue={InputValue}
          nodeStatus={nodeStatus}
        />
        {"guiunit" in parameterDetails && "value" in parameterDetails ? (
          <div>
            {false ? (
              <div
                className={`${styling.textboxUnit} ${
                  isIntregrator ? styling.textboxUnitAgg : ""
                }`}
              >
                {!outputToggle ? (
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
                      nowrap={true}
                    >
                      {parameterDetails?.guiunit?.value}
                    </HvTypography>
                  </HvTooltip>
                ) : (
                  <HvTypography
                    className={styling.outputArea}
                    variant="disabledText"
                    nowrap={true}
                  >
                    {parameterDetails?.guiunit?.value}
                  </HvTypography>
                )}
              </div>
            ) : (
              <div
                className={
                  groupKey === t("GENERAL_INPUTS") &&
                  AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId)
                    ? styling.dropdownArresterProperty
                    : styling.dropdownProperty
                }
              >
                <DropDownControl
                  groupKey={groupKey}
                  parameterKey={parameterKey}
                  valueKey={"guiunit"}
                  selectedDropDownValue={parameterDetails["guiunit"]?.value}
                  dropDownOptions={parameterDetails["guiunit"]?.options}
                  readOnly={readOnly}
                  currentExecutingStatus={currentExecutingStatus}
                  isEnabled={!parameterDetails["guiunit"]?.isEnabled}
                />
              </div>
            )}
          </div>
        ) : taskId !== MMT_TASKID ? (
          <div
            className={
              aggregatorPanel
                ? styling.emptyDropdownAggre
                : isIntregrator
                ? styling.emptyDropdownInt
                : styling.emptyDropdown
            }
          ></div>
        ) : (
          ""
        )}
        {parameterDetails?.tolPctMax !== null &&
          "tolPctMax" in parameterDetails && (
            <div className={styling.inputPropertyMinMax}>
              <HvInput
                id={parameterKey + "-min"}
                className={styling.inputMinBoxContainer}
                defaultValue={parameterDetails?.tolPctMin?.value}
                disableClear={true}
                placeholder={parameterDetails.tolPctMin.placeholder_text}
                onBlur={(e) => {
                  dispatch(
                    updateControlPanelValues({
                      groupKey: groupKey,
                      parameterKey: parameterKey,
                      valueKey: checkBoxDisplay,
                      updateKey: "tolPctMin",
                      value: e?.target?.value.trim(),
                    })
                  );
                }}
                endAdornment={
                  <InputAdornment className={styling.percentageIcon}>
                    %
                  </InputAdornment>
                }
              />
              <HvInput
                id={parameterKey + "-max"}
                className={styling.inputMaxBoxContainer}
                defaultValue={parameterDetails?.tolPctMax?.value}
                disableClear={true}
                placeholder={parameterDetails.tolPctMax.placeholder_text}
                onBlur={(e) => {
                  dispatch(
                    updateControlPanelValues({
                      groupKey: groupKey,
                      parameterKey: parameterKey,
                      valueKey: checkBoxDisplay,
                      updateKey: "tolPctMax",
                      value: e?.target?.value.trim(),
                    })
                  );
                }}
                endAdornment={
                  <InputAdornment className={styling.percentageIcon}>
                    %
                  </InputAdornment>
                }
              />
            </div>
          )}
        {
          <div
            className={
              aggregatorPanel ? styling.warningIconAggr : styling.warningIcon
            }
          >
            {parameterDetails?.errors && parameterDetails?.errors?.length ? (
              <HvTooltip title={getToolTip(parameterDetails?.errors)}>
                <img src={ICONS.WARNINGTRIANGLE} />
              </HvTooltip>
            ) : (
              <div style={{ minWidth: 32 }}></div>
            )}
          </div>
        }
      </HvGrid>

      {openArrester && (
        <ArresterTable
          showArresterTable={openArrester}
          handleArresterTableDialogPopup={handleArresterTableDialogPopup}
          isLoading={loading}
          taskLabel={props?.taskLabel}
          setSearchParams={setSearchParams}
          setboundValue={() => props.setboundValue()}
          groupId={props?.groupId}
          boundValue={props.boundValue}
        />
      )}
    </HvGrid>
  );
}

export default React.memo(Parameter);

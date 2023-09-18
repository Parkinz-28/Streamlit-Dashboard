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
import { PARAMETER, MIN_CHAR_OUTPUT_LIMIT_DMT } from "../../core/constants";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { Down } from "@hitachivantara/uikit-react-icons";
import { taskExecutionStatus } from "../../core/enums";
import EditTextModelPopUp from "./dataModelTable/EditTextModelPopUp";
import { useSelector } from "react-redux";
import { handleOutputValues } from "core/utilities/dataModelUtilities";
import useOutputDataModel from "./useOutputDataModel";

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
  } = useOutputDataModel(props);

  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const currentExecutingStatus =
    (workSpaceSliceInfo.nodeStatus === taskExecutionStatus.Initiated ||
      workSpaceSliceInfo.nodeStatus === taskExecutionStatus.Queued ||
      props.executionStatus === taskExecutionStatus.Calculating) &&
    !props.aggregatorPanel;

  /**
   * To Process API data from Object to Array
   */

  const getAccordion = () => {
    return parameter
      .sort((a, b) => a.order - b.order)
      .map((group, groupIndex) => {
        return (
          <Accordion
            className={styling.accordionHeader}
            classes={{ root: styling.accordionRoot }}
            defaultExpanded
          >
            <AccordionSummary
              expandIcon={<Down />}
              className={`${styling.accordionContainer} ${
                props.isIntregrator ? styling.accordionContainerAggInt : ""
              }`}
            >
              <HvGrid container spacing={0}>
                <HvGrid item md={12} lg={12} xl={12}>
                  <HvTypography
                    variant={props.outputToggle ? "disabledText" : ""}
                  >
                    {group.displayName}
                  </HvTypography>
                </HvGrid>
              </HvGrid>
            </AccordionSummary>
            <AccordionDetails
              className={`${styling.dataAccordionTable} ${
                props.isIntregrator ? styling.dataAccordionTableAggInt : ""
              }`}
            >
              {Object.entries(group)
                .filter((parameter) => parameter[1]?.type === PARAMETER)
                .sort((a, b) => a[1]?.order - b[1]?.order)
                .map((parameter, index) => {
                  return getCheckBoxAndParameter(
                    {
                      ...parameter[1],
                      valueKey: parameter[0],
                      groupKey: group.groupKey,
                    },
                    index,
                    groupIndex
                  );
                })}
            </AccordionDetails>
          </Accordion>
        );
      });
  };

  const getCheckBoxAndParameter = (parameter) => {
    return (
      <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        className={`${styling.rightBase}
            ${props.isIntregrator ? styling.rightBaseAggInt : ""}`}
      >
        <div
          className={
            props.isIntregrator
              ? styling.parameterDisplaNameInt
              : styling.parameterDisplayName
          }
        >
          <HvTooltip
            title={<HvTypography>{parameter?.description}</HvTypography>}
            placement="top-start"
          >
            <HvTypography
              id={parameter?.path?.split(".")[1]}
              variant={props.outputToggle ? "disabledText" : ""}
            >
              {parameter.displayName}
            </HvTypography>
          </HvTooltip>
        </div>

        <div>
          <HvTooltip
            title={
              parameter?.value?.value?.toString()?.length >
              MIN_CHAR_OUTPUT_LIMIT_DMT ? (
                <HvTypography>
                  {handleOutputValues(parameter?.value?.value)}
                </HvTypography>
              ) : (
                ""
              )
            }
          >
            <div>
              <HvInput
                id={parameter?.path?.split(".")[1] + "-output"}
                value={handleOutputValues(parameter?.value?.value)}
                className={
                  !("guiunit" in parameter)
                    ? styling.singleOutTextbox
                    : styling.outputProperty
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
                  !currentExecutingStatus && (
                    <DropRightXS
                      className={styling.inputEditIconStyle}
                      onClick={() => {
                        handleEditTextClick(
                          parameter,
                          parameter.groupKey,
                          parameter.valueKey
                        );
                      }}
                    />
                  )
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
            title={<HvTypography>{parameter?.guiunit?.value}</HvTypography>}
          >
            <HvTypography
              id={parameter?.path?.split(".")[1] + "-guiunit"}
              className={styling.outputArea}
              nowrap={true}
              variant={`${!props.outputToggle ? "disabledText" : ""}`}
            >
              {parameter?.guiunit?.value}
            </HvTypography>
          </HvTooltip>
        </div>
      </HvGrid>
    );
  };

  const useStyles = makeStyles((theme) => ({
    disableOutput: {
      width: 200,
      marginLeft: 0,
      paddingRight: 8.5,
      display: "flex",
      justifyContent: "flex-end",
      alignContent: "center",
      flexWrap: "wrap",
      height: 32,
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    inputEditIconStyle: {
      cursor: "pointer",
      visibility: "hidden",
      "&:hover": {
        visibility: "visible",
      },
    },
    calculatedoutputStyle: {
      textAlign: "right",
      color: `${theme.hv.palette.atmosphere.atmo5}`,
    },
    tableIconStyle: {
      "&:hover": {
        backgroundColor: theme.hv.palette.semantic.sema7,
      },
      backgroundColor: theme.hv.palette.semantic.sema7,
      borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    tableIconDisabledStyle: {
      backgroundColor: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    vectoroutputStyle: {
      "& .HvBaseInput-inputRoot": {
        height: "32px",
        marginLeft: "1px",
        backgroundColor: theme.hv.palette.semantic.sema7,
      },
    },
    vectoroutputArchiveStyle: {
      "& .HvBaseInput-inputRoot": {
        height: "32px",
        marginLeft: "1px",
        backgroundColor: theme.hv.palette.atmosphere.atmo3,
      },
    },
    vectoriconArchiveStyle: {
      height: "31px",
      width: "70px",
      paddingLeft: "15px",
      backgroundColor: theme.hv.palette.atmosphere.atmo3,
    },
    vectoriconStyle: {
      height: "30px",
      width: "70px",
      paddingLeft: "15px",
      backgroundColor: theme.hv.palette.semantic.sema7,
    },
    formulaiconStyle: {
      height: "30px",
      width: "70px",
      padding: "8px 0px 0px 22px",
      backgroundColor: theme.hv.palette.semantic.sema7,
    },
    formulaiconArchiveStyle: {
      height: "30px",
      width: "70px",
      padding: "8px 0px 0px 22px",
      backgroundColor: theme.hv.palette.atmosphere.atmo3,
    },
    vectoriconStyleBgc: {
      background: theme.hv.palette.semantic.sema7,
    },
    textboxUnit: {
      height: 32,
      width: 100,
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    textboxDropdownArrester: {
      height: 32,
      width: 221,
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      background: theme.hv.palette.semantic.sema7,
      display: "flex",
      borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    configTypeDropdownMCPCreep: {
      height: 32,
      width: 221,
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      display: "flex",
    },
    textboxUnitAgg: {
      width: 60,
      border: 0,
    },
    bindingBackground: {
      display: "flex",
      alignItems: "center",
      width: 221,
      height: 31,
      justifyContent: "right",
      background: theme.hv.palette.semantic.sema7,
    },
    outputStyle: {
      textAlign: "right",
    },
    inputEditIconStyle: {
      cursor: "pointer",
      visibility: "hidden",
    },
    accordionContainer: {
      width: "100%",
      maxHeight: "32px",
      minHeight: "32px !important",
      margin: "0",
      backgroundColor: theme.hv.palette.atmosphere.atmo2,
      flexDirection: "row-reverse",
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      "&:hover": {
        "& $rightBase": {
          visibility: "visible",
        },
      },
      "& .MuiAccordionSummary-expandIconWrapper.Mui-expanded": {
        transform: "rotate(180deg)",
      },
      "& .MuiAccordionSummary-content": {
        marginLeft: theme.spacing(1),
        display: "flow-root",
      },
    },
    dropdownArresterStyle: {
      position: "relative",
      top: "0.5rem",
      marginLeft: "auto",
      right: "34px",
    },
    accordionContainerAggInt: {
      backgroundColor: `${theme.hv.palette.atmosphere.atmo6}`,
    },
    bindingBtn: {
      display: "flex",
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    bindingBtnBorder: {
      display: "flex",
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      height: "32px",
    },
    checkBox: {
      marginRight: 220,
      position: "relative",
      borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    checkBoxAggInt: {
      borderRight: 0,
      marginRight: 205,
    },
    checkBoxProperty: {
      marginLeft: "5px",
      position: "relative",
    },
    singleDropDown: {
      width: 221,
      "& .HvBaseDropdown-header": {
        border: "none",
        height: "32px",
        background: "initial",
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      },
    },
    bodyTextStyles: {
      color: theme.hv.palette.accent.acce3,
      padding: "5px",
    },
    headerStyles: {
      display: "flex",
      alignItems: "center",
      paddingBottom: "10px",
    },
    bodyStyles: {
      border: `1px solid ${theme.hv.palette.accent.acce3}`,
      display: "flex",
      marginBottom: "5px",
    },
    opacityClass: {
      opacity: "0.5",
    },
    outputArea: {
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      marginLeft: 5,
      position: "relative",
      top: 8,
    },
    dataAccordionTable: {
      padding: "0",
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    dataAccordionTableAggInt: {
      border: 0,
    },
    bindingBtnStyle: {
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      textDecoration: "none",
      height: 31,
      display: "flex",
      alignContent: "center",
      flexWrap: "wrap",
      paddingLeft: 23,
      fontSize: "small",
      flex: "auto",
      paddingRight: 23,
      background: theme.hv.palette.semantic.sema7,
    },
    singleOutTextbox: {
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      width: 200,
      marginLeft: 0,
      height: "32px",
      paddingRight: "1.5px",
      "& .HvBaseInput-readOnly": {
        "& .HvBaseInput-inputRootFocused": {
          boxShadow: "none",
          outline: "none",
        },
      },
      "& .HvBaseInput-inputBorderContainer": {
        display: "none",
      },
      "& .HvBaseInput-root": {
        "& .HvBaseInput-inputRoot": {
          height: 31,
        },
      },
      "&:hover ": {
        "& $inputEditIconStyle": {
          visibility: "visible",
        },
      },
    },
    outText: {
      marginRight: 99,
    },
    outputProperty: {
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      width: "200px",
      marginLeft: 0,
      height: "32px",
      paddingRight: "1.5px",
      "& .HvBaseInput-inputBorderContainer": {
        display: "none",
      },
      "& .HvBaseInput-root": {
        "& .HvBaseInput-inputRoot": {
          height: 30,
          marginTop: 1,
        },
      },
      "& .HvBaseInput-readOnly": {
        "& .HvBaseInput-inputRootFocused": {
          boxShadow: "none",
          outline: "none",
        },
      },
      "&:hover ": {
        "& $inputEditIconStyle": {
          visibility: "visible",
        },
      },
    },
    inputProperty: {
      width: 150,
      marginLeft: 0,
      height: "32px",
      paddingRight: "2px",
      textAlign: "right",
      "& .HvBaseInput-inputBorderContainer": {
        display: "none",
        backgroundColor: "none",
      },
      "& .HvBaseInput-input": {
        textAlign: "right",
        marginLeft: 5,
        marginRight: 5,
      },
      "& .HvBaseInput-root": {
        background: "none",
        "& .HvBaseInput-inputRoot": {
          height: 32,
          borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        },
      },
    },
    inputPropertyMinMax: {
      marginLeft: 0,
      paddingRight: 2,
      paddingBottom: 3,
      height: 32,
      display: "flex",
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      "& .HvBaseInput-inputBorderContainer": {
        display: "none",
        backgroundColor: "none",
      },
      "& .HvBaseInput-input": {
        textAlign: "right",
        marginLeft: 5,
        marginRight: 5,
        marginTop: -2,
      },
      "& .HvBaseInput-root": {
        "& .HvBaseInput-inputRoot": {
          height: 31,
        },
      },
    },
    inputMinBoxContainer: {
      width: "80px",
      paddingLeft: "1px",
      borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    inputMaxBoxContainer: {
      paddingLeft: "1px",
      width: "79px",
      borderRight: `${theme.hv.palette.atmosphere.atmo4}`,
    },
    percentageIcon: {
      padding: "3.5px",
      marginRight: "-12px",
      alignSelf: "center",
    },
    checkBoxContainer: {
      borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      padding: "5px 16px 5px 16px",
      display: "flex",
    },
    accordionRoot: {
      borderLeft: 0,
    },
    dialogTitlePara: {
      fontSize: "14px",
      fontWeight: 400,
      lineHeight: "20px",
      letterSpacing: "0.36px",
      margin: "10px 0 15px 0",
    },
    parameterEmpty: {
      fontSize: "10px",
      fontWeight: 700,
      lineHeight: "14px",
      color: "#CCCED0",
      letterSpacing: "0.36px",
      margin: "51px 0 20px 0",
    },
    levelDropDown: {
      paddingTop: "5px",
    },
    accordionHeader: {
      margin: "0 !important",
    },
    tagsInput: {
      display: "block",
      height: "30px",
    },
    inputTagContainer: {
      marginTop: "28px",
    },
    panelRoot: {
      padding: "0",
      maxHeight: "116px",
      minHeight: "50px",
      overflow: "auto",
      position: "relative",
      marginTop: "23px",
      zIndex: "9",
      width: "100%",
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    selectionListRoot: {
      width: "100%",
      "& .HvSelectionList-listbox": {
        paddingBottom: "0",
      },
    },
    tagCheckBox: {
      padding: "3px 0",
    },
    buttonsWrapper: {
      display: "flex",
      width: "98%",
      height: "inherit",
      justifyContent: "center",
      marginRight: "10px",
      alignItems: "center",
      flexFlow: "column",
    },
    dropDown: {
      height: "110px",
    },
    emptyDropdown: {
      width: 100,
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      height: 32,
    },
    emptyDropdownAggre: {
      width: 100,
      borderLeft: "none",
      height: 32,
    },
    emptyDropdownInt: {
      width: 100,
      borderLeft: 0,
      height: 32,
    },
    dropdownProperty: {
      marginLeft: "0px",
      width: 100,
      "& .HvBaseDropdown-header": {
        border: "none",
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      },
    },
    dropdownArresterProperty: {
      marginLeft: "0px",
      width: 100,
      "& .HvBaseDropdown-header": {
        border: "none",
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        background: theme.hv.palette.semantic.sema7,
      },
    },
    dropdownPropertyAggre: {
      marginLeft: "10px",
      width: 66,
    },
    modelInputStyle: {
      width: 150,
      marginLeft: 0,
      paddingBottom: 3,
      height: 30,
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
      },
      "& .HvBaseInput-inputBorderContainer": {
        display: "none",
        backgroundColor: "none",
      },
      "& .HvBaseInput-input": {
        height: "5px",
        textAlign: "right",
        marginLeft: 5,
        marginRight: 5,
      },
      "& .HvBaseInput-root": {
        "& .HvBaseInput-inputRoot": {
          height: 29,
          marginTop: 1,
        },
      },
      "&:hover ": {
        "& $inputEditIconStyle": {
          visibility: "visible",
        },
      },
    },
    modelInputStyleInt: {
      width: 228,
    },
    dropdownListContainerInner: {
      minWidth: 100,
      "& .HvDropdownList-listContainer": {
        padding: 5,
      },
    },
    rightBase: {
      display: "flex",
      justifyContent: "flex-end",
      paddingRight: "12px",
      paddingLeft: "10px",
      height: "32px",
      alignItems: "center",
      borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      "&[data-error='true']": {
        background: theme.hv.palette.semantic.sema9,
        "& .HvBaseDropdown-header": {
          backgroundColor: theme.hv.palette.semantic.sema9,
        },
      },
      "&[data-error='false']": {
        "&:hover": {
          cursor: "pointer",
          background: theme.hv.palette.atmosphere.atmo3,
        },
      },
    },
    rightBaseAggInt: {
      border: 0,
      margin: "5px 0",
      "&[data-error='true']": {
        "& .HvBaseDropdown-header": {
          backgroundColor: "none",
        },
      },
      "&[data-error='false']": {
        "&:hover": {
          cursor: "pointer",
          background: "none",
        },
      },
    },
    rightBaseBindingAggInt: {
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      paddingLeft: 0,
      margin: "5px 0",
      width: 228,
      borderRadius: 2,
      "&[data-error='true']": {
        "& .HvBaseDropdown-header": {
          backgroundColor: "none",
        },
      },
      "&[data-error='false']": {
        "&:hover": {
          cursor: "pointer",
          background: "none",
        },
      },
    },
    inputLinkStyle: {
      textDecoration: "none",
      paddingRight: 40,
      fontSize: "small",
      textAlign: "right",
      width: 150,
      color: theme.hv.palette.accent.acce1,
    },
    inputInlineEdit: {
      display: "flex",
      "& .HvBaseInput-readOnly": {
        "& .HvBaseInput-inputRootFocused": {
          boxShadow: "none",
          outline: "none",
        },
      },
      "& .HvButton-ghostDisabled": {
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      },
    },
    warningIcon: {
      minWidth: 30,
      display: "revert",
      height: 32,
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    warningIconAggr: {
      minWidth: 30,
      display: "revert",
      height: 32,
      borderLeft: "none",
    },
    parameterDisplayName: {
      flex: "auto",
      paddingLeft: 23,
      "& .HvTypography-normalText": {
        width: 170,
      },
    },
    parameterDisplayNameAggre: {
      flex: "auto",
      paddingLeft: "20px",
      width: 140,
      minWidth: 138,
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
      "& .HvTypography-normalText": {
        width: "150px",
      },
    },
    parameterDisplaNameInt: {
      flex: "auto",
      width: 280,
      overflow: "hidden",
      whiteSpace: "nowrap",
      paddingLeft: 20,
      textOverflow: "ellipsis",
    },
    bindingStyle: {
      textDecoration: "none",
      paddingRight: 40,
      fontSize: "small",
      textAlign: "right",
      width: 150,
    },
    tooltipStyle: {
      maxHeight: "450px",
      overflow: "auto !important",
    },
    bindingStyleInt: {
      width: 230,
      padding: "8px 5px",
      height: 34,
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      borderRadius: 2,
    },
    tableStyle: {
      "& .HvBaseInput-root": {
        "& .HvBaseInput-inputRoot": {
          height: 32,
          backgroundColor: theme.hv.palette.semantic.sema7,
          borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        },
      },
    },
  }));

  const styling = useStyles();
  const appStyles = defaultAppStyles();
  return (
    <>
      {getAccordion()}
      {showTextModel && (
        <EditTextModelPopUp
          setIsDirty={props.setIsDirty}
          setShowTextModel={setShowTextModel}
          editInputInfo={editInputInfo}
          showTextModel={showTextModel}
          isProjectArchived={props.isProjectArchived}
          executionStatus={props.executionStatus}
          handleCancelDialog={handleCancelDialog}
          updateJson={updateModelJson}
          type={props.type}
          updateValue={updateValue}
          setTempText={setTempText}
        />
      )}
    </>
  );
}

export default React.memo(OutputDataModelTable);

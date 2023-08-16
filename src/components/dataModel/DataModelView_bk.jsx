import React from "react";
import {
  HvGrid,
  HvTypography,
  HvPanel,
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { Down } from "@hitachivantara/uikit-react-icons";
import useDataModel from "./useDataModel";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import DataModelTableView from "./dataModelTable/DataModelTableView";
import { defaultAppStyles } from "../../core/themes/defaultAppStyles";
import {
  PARAMETER,
  GROUP,
  PANEL_CONTENT,
  PANEL_HEADER,
} from "../../core/constants";
import EditTextModelPopUp from "./dataModelTable/EditTextModelPopUp";
const useStyles = makeStyles((theme) => ({
  accordionContainer: {
    width: "100%",
    maxHeight: "32px",
    minHeight: "32px !important",
    margin: "0",
    backgroundColor: theme.hv.palette.atmosphere.atmo2,
    flexDirection: "row-reverse",
    borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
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
  rightBase: {
    display: "flex",
    justifyContent: "flex-end",
    visibility: "hidden",
  },
  tableRowStyles: {
    "& .HvTableCell-variantCheckbox": {
      borderRight: "none",
    },
  },
  dataAccordionTable: {
    padding: "0",
  },
  "&  .MuiAccordion-root .MuiAccordion-rounded .Mui-expanded": {
    marginBottom: "0px",
  },
  accordionRoot: {
    borderLeft: 0,
  },
  accordionHeader: {
    margin: "0 !important",
  },
  gapContent: {
    "&> div": {
      borderLeft: `10px solid ${theme.hv.palette.atmosphere.atmo2}`,
    },
    "& .MuiCollapse-entered": {
      borderLeft: 0,
      paddingLeft: 0,
    },
  },
  imagePadding: {
    padding: "15px",
  },
  groupPanelCss: {
    borderRadius: "0px",
    marginLeft: "1px",
  },
  content: {
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    textAlign: "center",
    overflow: "hidden",
  },
  textPadding: {
    padding: "10px",
    textTransform: "uppercase",
  },
  parametersPanelCss: {
    padding: "25% 0% ",
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    textAlign: "center",
    overflow: "hidden",
  },
  accordionContainerParent: {
    overflow: "hidden",
  },
  accordionDetails: {
    border: 0,
  },
}));

const getAccordion = (
  handleEditTextClick,
  updateModelJson,
  getFilterData,
  data,
  classes,
  t,
  appStyles,
  props,
  borderIndex,
  type,
  updateBindingDataInJson
) => {
  return (
    <>
      {getFilterData(data, GROUP).map((groupItem, index) => {
        return (
          <div>
            <Accordion
              className={[
                classes.accordionHeader,
                borderIndex ? classes.gapContent : "no-gape",
              ].join(" ")}
              classes={{ root: classes.accordionRoot }}
              defaultExpanded
            >
              <AccordionSummary
                expandIcon={<Down />}
                aria-controls={PANEL_CONTENT}
                id={PANEL_HEADER + [index]}
                className={classes.accordionContainer}
              >
                <HvGrid container spacing={0}>
                  <HvGrid item xs={2} sm={2} md={6} lg={6} xl={6}>
                    <HvTypography variant="highlightText">
                      {" "}
                      {groupItem.displayName}
                    </HvTypography>
                  </HvGrid>
                  <HvGrid item xs={2} sm={2} md={6} lg={6} xl={6}></HvGrid>
                </HvGrid>
              </AccordionSummary>
              <AccordionDetails className={classes.dataAccordionTable}>
                {groupItem?.nodes?.length ? (
                  getAccordion(
                    handleEditTextClick,
                    updateModelJson,
                    getFilterData,
                    groupItem.nodes,
                    classes,
                    t,
                    appStyles,
                    props,
                    borderIndex + 1,
                    type,
                    updateBindingDataInJson
                  )
                ) : (
                  <div>
                    <HvPanel className={classes.groupPanelCss}>
                      <div className={classes.content}></div>
                    </HvPanel>
                  </div>
                )}
              </AccordionDetails>
            </Accordion>
          </div>
        );
      })}
      <DataModelTableView
        setIsDirty={props.setIsDirty}
        handleEditTextClick={handleEditTextClick}
        updateModel={updateModelJson}
        tableData={getFilterData(data, PARAMETER)}
        type={props.type}
        nodes={props.nodes}
        workspaceId={props.workspaceId}
        updateBindingDataInJson={updateBindingDataInJson}
        dataBindingNodes={props.dataBindingNodes}
        isProjectArchived={props.isProjectArchived}
        openControlPanelClick={props.openControlPanelClick}
        modelData={props.modelData}
        hidePopper={props.hidePopper}
        executionStatus={props.executionStatus}
        setHidePopper={props.setHidePopper}
        setInputMetaData={props.setInputMetaData}
        inputMetaData={props.inputMetaData}
      />
    </>
  );
};

function DataModelView(props) {
  const classes = useStyles();
  const { t } = useTranslation();
  const appStyles = defaultAppStyles();
  const { type } = props;
  const {
    getFilterData,
    updateModelJson,
    displayJson,
    showTextModel,
    handleEditTextClick,
    handleCancelDialog,
    editInputInfo,
    setShowTextModel,
    updateJson,
    updateBindingDataInJson,
  } = useDataModel(props);
  return (
    <div className={classes.accordionContainerParent}>
      {displayJson?.length ? (
        getAccordion(
          handleEditTextClick,
          updateModelJson,
          getFilterData,
          displayJson,
          classes,
          t,
          appStyles,
          props,
          0,
          type,
          updateBindingDataInJson
        )
      ) : (
        <div>
          <HvPanel className={classes.groupPanelCss}>
            <div></div>
          </HvPanel>
        </div>
      )}
      {showTextModel ? (
        <EditTextModelPopUp
          setIsDirty={props.setIsDirty}
          setShowTextModel={setShowTextModel}
          updateJson={updateJson}
          editInputInfo={editInputInfo}
          showTextModel={showTextModel}
          handleCancelDialog={handleCancelDialog}
          isProjectArchived={props.isProjectArchived}
          executionStatus={props.executionStatus}
        />
      ) : null}
    </div>
  );
}
DataModelView.propTypes = {
  newGroupName: PropTypes.string,
  handleCreateParameter: PropTypes.func,
};

DataModelView.defaultProps = {};

export default DataModelView;

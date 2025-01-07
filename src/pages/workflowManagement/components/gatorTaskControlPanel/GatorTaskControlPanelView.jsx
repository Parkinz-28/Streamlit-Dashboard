import React from "react";
import {
  HvPanel,
  HvLoading,
  theme
} from "@hitachivantara/uikit-react-core";
import useGatorTaskControlPanel from "./useGatorTaskControlPanel";
import GatorDataModel from "./gatorDataModel/GatorDataModel";
import { taskNodeTypes, integratorStatus } from "@core/enums";
import AddEditColumnModel from "./dialog/AddEditColumn/AddEditColumnModel";
import GatorPanelHeader from "./gatorPanelHeader/GatorPanelHeader";
import { css } from "@emotion/css";
// import HarmonicsAggregator from "./HarmonicsAggregator";
import harmonicsData from "@core/utilities/harmonics_data.json";

import { HarmonicsProvider } from "./harmonicsAggregator/HarmonicsContext";
import Sidebar from "./harmonicsAggregator/Sidebar";
import ContentArea from "./harmonicsAggregator/ContentArea";

const styles = {
  panelRoot: css({
    position: "fixed",
    bottom: 0,
    height: "calc(100% / 2.5)",
    padding: 0,
    margin: "8px 0px 0px 0px",
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    width: "100%",
  }),
  expanded: css({
    height: "calc(100vh - 130px)",
    "@media (max-width: 959px)":{
      height: "calc(100vh - 180px)",
    },
  }),
  expandedWithBanner: css({
    height: "calc(100vh - 163px)",
    "@media (max-width: 900px)":{
      height: "calc(100vh - 211px)",
    },
  }),
  loader: css({
    height: "calc(100% - 48px)",
  }),
  executionStatusBorder: css({
    backgroundColor: theme.colors.secondary,
    height: 3,
  }),
  publishBorder: css({
    backgroundColor: theme.colors.positive,
    height: 3,
  }),
  table: css({
    width: "100%"
  }),
  outdatedStatusBorder: css({
    backgroundColor: theme.colors.warning,
    height: 3,
  }),
};

function GatorTaskControlPanelView(props) {
  const {
    panelToggle,
    setPanelToggle,
    isLoading,
    unEditable,
    readOnly,
    handleExpandPanel,
    toggleEdit,
    isPublished,
    pulledStatus,
    releaseStatus,
    isViewerRole,  
    studyId,
    isPublishedOutdated,
    showVersion,
    studyName,
    autoBindClickHandler,
    isCanvasLocked,
    selectedTaskNodeDetails,
    isProjectArchived,
    handleAutoBindResponse,
    resetAggregatorTable,
    updateModifiedTag,
    searchTerm,
    setSearchTerm,
  } = useGatorTaskControlPanel(props);

  const classes = styles;
  let statusBorderStyle = (nodeType) => {
    switch (nodeType) {
      case taskNodeTypes.aggregator:
        return isPublished ? `${classes.publishBorder}` : `${classes.executionStatusBorder}`;
      case taskNodeTypes.integrator:
        if (pulledStatus === integratorStatus.Latest) {
          return `${classes.publishBorder}`;
        } else {
          return `${classes.executionStatusBorder}`;
        }
    }
  }

  
  const bannerDisplayed = isCanvasLocked ? classes.expandedWithBanner : classes.expanded;
  return (
    <>
        <HvPanel
          width="100%"
          classes={{
            root: classes.panelRoot,
          }}
          className={panelToggle ? bannerDisplayed : ""}
        >
          <div className={statusBorderStyle(selectedTaskNodeDetails?.type)}></div>
          <GatorPanelHeader
            isLoading={isLoading}
            isViewerRole={isViewerRole}
            isProjectArchived={isProjectArchived}
            unEditable={unEditable}
            readOnly={readOnly}
            isPublished={isPublished}
            toggleEdit={toggleEdit}
            studyName={studyName}
            pulledStatus={pulledStatus}
            showVersion={showVersion}
            isPublishedOutdated={isPublishedOutdated}
            releaseStatus={releaseStatus}
            studyId={studyId} 
            autoBindClickHandler={autoBindClickHandler}
            handleExpandPanel={handleExpandPanel}
            panelToggle={panelToggle} 
            setPanelToggle={setPanelToggle}
            handleConfirmationModal={props.handleConfirmationModal}
            resetAggregatorTable={resetAggregatorTable}
            updateModifiedTag={updateModifiedTag}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
          />
          {isLoading ? (
            <HvLoading className={classes.loader} />
          ) : (
            // <GatorDataModel
            //   readOnly={readOnly}
            //   pulledStatus={pulledStatus}
            //   nodeType={selectedTaskNodeDetails?.type}
            //   handleAutoBindResponse={handleAutoBindResponse}
              searchTerm={searchTerm}
            // />
            // <HarmonicsAggregator data={harmonicsData}/>
            <HarmonicsProvider initialData={harmonicsData}>
              <div style={{ display: "flex", height: "100%" }}>
                <Sidebar columns={harmonicsData.columns} />
                <ContentArea parameters={harmonicsData.parameters} />
              </div>
            </HarmonicsProvider>
          )}
        </HvPanel>
      <AddEditColumnModel />
    </>
  );
};

export default React.memo(GatorTaskControlPanelView);

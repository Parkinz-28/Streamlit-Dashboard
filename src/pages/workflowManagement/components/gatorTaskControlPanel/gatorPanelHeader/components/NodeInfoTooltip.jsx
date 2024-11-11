import React, { useState, useRef, useEffect } from 'react';
import { Info } from "@hitachivantara/uikit-react-icons";
import { HvButton, HvTypography, theme } from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Popper } from '@mui/material';
import { GET_MODIFIED_STATUS } from "@core/services/dataService/workSpace/queries";
import { useLazyQuery } from '@apollo/client';
import PropTypes from 'prop-types';
import { css } from "@emotion/css";


const styles = {
  popperStyle: css({
    boxShadow: "0 2px 12px rgb(65 65 65 / 12%)",
    padding: 15,
    borderRadius: 4,
    width: 255,
    backgroundColor: theme.colors.atmo1,
  }),
  taskGroupTitle: css({
    paddingBottom: 10,
  }),
  versionGroup: css({
    paddingTop: "5px",
  }),
};

function NodeInfoTooltip({ updateTrigger }) {

  const { t } = useTranslation();
  const classes = styles;
  const [showTooltip, setShowTooltip] = useState(false);
  const ref = useRef(null);
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const aggInstanceId = selectedTaskNodeDetails?.data?.aggregator_instance_id;

  // query to check whether the data model is modified from the original template
  const [getModifiedStatus, { data }] = useLazyQuery(
    GET_MODIFIED_STATUS, 
    {
      variables: { aggregatorInstanceId: aggInstanceId },
      fetchPolicy: 'no-cache' 
    }
  );

  // invoke the query to get the modified status
  useEffect(() => { getModifiedStatus() }, [updateTrigger]);

  // helper fn that checks data returned by query to see if data model is modified or not
  const isModifiedDataModel = () => {
    if (!data) { return false }
    if (!data.aggregator_instance?.length) { return false; }
    return !!data.aggregator_instance[0].updated_data_model;
  }

  return (
    <>
      <HvButton
        variant="semantic"
        icon
        aria-label="Info"
        ref={ref}
        onMouseLeave={() => setShowTooltip(false)}
        onMouseOver={() => setShowTooltip(true)}
      >
        <Info />
      </HvButton>
      <Popper
        open={showTooltip}
        anchorEl={ref.current}
        placement="bottom-start"
        className={classes.popperStyle}
        modifiers={[
          {
            name: "flip",
            enabled: true,
            options: {
              altBoundary: false,
              rootBoundary: "viewport",
              padding: 8,
            },
          },
        ]}
      >
        <HvTypography
          className={classes.taskGroupTitle}
          variant="label"
        >
          {t("DerivedFrom")}: {selectedTaskNodeDetails?.data?.taskName} {isModifiedDataModel() && <span>({t("Modified")})</span>}
        </HvTypography>
        <HvTypography variant="body">
          {selectedTaskNodeDetails?.data?.description}
        </HvTypography>
        <HvTypography
          className={classes.versionGroup}
          variant="body"
        >
          {t("version")} {selectedTaskNodeDetails?.data?.version} 
        </HvTypography>
      </Popper>
    </>
  )
}

export default React.memo(NodeInfoTooltip);

NodeInfoTooltip.propTypes = {
  updateTrigger: PropTypes.bool
};

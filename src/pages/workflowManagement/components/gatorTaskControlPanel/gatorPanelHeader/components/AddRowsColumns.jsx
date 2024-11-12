import React from "react";
import { useState } from "react";
import { useDispatch } from 'react-redux';
import { AccessData } from "@core/controlAccessIds";
import { ICONS } from "@assets/icons/icons";
import { useTranslation } from 'react-i18next';
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { useLazyQuery } from "@apollo/client";
import { GET_PARAMETER_DATA_TYPE } from "@core/services/dataService/workSpace/queries";
import { openAddEditColumn } from '@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice';
import { integratorStatus } from "@core/enums";
import NewParameterView from "@pages/workflowManagement/components/gatorTaskControlPanel/dialog/NewParameterView"
import NewDataDialogView from "@pages/workflowManagement/components/gatorTaskControlPanel/dialog/NewDataDialogView"
import PropTypes from "prop-types";
import { css } from '@emotion/css';
import { theme } from "@hitachivantara/uikit-react-core";

const styles = {
  controlPanelButtonStyle:css({
    marginLeft: "5px",
    marginRight: "5px",
    border: `1px solid ${theme.colors.secondary}`,
    "&:first-child": {
      marginRight: "5px"
    },
  }),
}

function AddRowsColumns({
  pulledStatus,
  openNewDataView,
  setOpenNewDataView,
  getUpdatedDataForIntegrator,
  studyId,
  setPanelToggle
}) {

  const { t } = useTranslation();
  const classes = styles;
  const dispatch = useDispatch();

  const [openNewParaView, setOpenNewParaView] = useState(false);
  const [dataType, setDataType] = useState([]);

  const [getParameterDataType] = useLazyQuery(
    GET_PARAMETER_DATA_TYPE,
    {
      fetchPolicy: "no-cache",
      onCompleted: (res) => {
        const fullResponse = {
          data: res,
          loading: false,
          networkStatus: 7,
          error: null,
        };
        setDataType(fullResponse);
      },
      onError: (err) => { },
    }
  );

  const getDataTypes = () => {
    getParameterDataType({ fetchPolicy: "network-only" });
  };

  const addColumnClickHandler = () => {
    dispatch(openAddEditColumn(""))
  }

  const addRowClickHandler = () => {
    getDataTypes();
    setOpenNewParaView(true)
  }

  return (
    <>
      <HvButtonWrapper {...AccessData.inputPanelAccess}
        id="add-param-btn"
        onClick={() => { addRowClickHandler() }}
        variant="secondarySubtle"
        className={classes.controlPanelButtonStyle}
        startIcon={<img alt="" src={ICONS.ROWADDGATOR} />}
      >
        {t("AddParameter")}
      </HvButtonWrapper>
      <HvButtonWrapper {...AccessData.inputPanelAccess}
        id="addColumn-btn"
        onClick={() => { addColumnClickHandler() }}
        variant="secondarySubtle"
        className={classes.controlPanelButtonStyle}
        startIcon={<img alt="" src={ICONS.ADDCOLUMN} />}
      >
        {t("AddColumn")}
      </HvButtonWrapper>
      {openNewDataView && pulledStatus === integratorStatus.Outdated &&
        <NewDataDialogView
          openNewDataView={openNewDataView}
          setOpenNewDataView={setOpenNewDataView}
          studyId={studyId}
          getUpdatedDataForIntegrator={getUpdatedDataForIntegrator}
          setPanelToggle={setPanelToggle}
        />
      }
      {openNewParaView &&
        <NewParameterView
          openNewParaView={openNewParaView}
          setOpenNewDataView={setOpenNewDataView}
          setOpenNewParaView={setOpenNewParaView}
          dataType={dataType}
          setDataType={setDataType}
        />
      }
    </>
  )
}

export default React.memo(AddRowsColumns);

AddRowsColumns.propTypes = {
  readOnly: PropTypes.bool,
  openNewDataView: PropTypes.bool,
  setOpenNewDataView: PropTypes.func,
  getUpdatedDataForIntegrator: PropTypes.func,
  studyId: PropTypes.number,
  setPanelToggle: PropTypes.func,
  pulledStatus: PropTypes.string
}
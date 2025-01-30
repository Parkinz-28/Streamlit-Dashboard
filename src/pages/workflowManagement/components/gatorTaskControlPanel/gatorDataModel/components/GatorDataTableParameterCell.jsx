import React from "react";
import {
  HvTypography,
  HvTooltip,
  theme
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { useSelector, useDispatch } from "react-redux";
import { taskNodeTypes } from "@core/enums";
import DeleteIcon from "@pages/workflowManagement/components/gatorTaskControlPanel/gatorDataModel/DeleteIcon.jsx";
import { HvDropDownMenuWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { deleteRow } from "@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice.js";
import PropTypes from "prop-types";
import { css } from '@emotion/css';
import { CONTROL_PANEL_ID } from "@core/constants";

const styles = {
  parameterDisplayName: css({
    flex: "auto",
    display: "flex",
    alignItems: "center",
    "& .HvTypography-body": {
      width: "225px",
      fontSize: "14px",
      fontWeight: 400,
      letterSpacing: "0.36px",
      textOverflow: "ellipsis",
      paddingLeft: "7px",
    },
  }),
  headerStyle: css({
    position: "sticky",
    left: 0,
    zIndex: 1,
    backgroundColor: theme.colors.atmo1,
  }),
  FontColStyle: css({
    color: theme.colors.brand,
  }),
  deleteIcon: css({
    width: "11rem",
    "& .HvListItem-disabled": {
      color: theme.colors.secondary_60,
      "& .HvTypography-selectedNavText ": {
        color: theme.colors.secondary_60,
      },
    },
    "& .HvListItem-gutters": {
      display: "flex",
      alignItems: "center",
    },
    "& .HvListItem-startAdornment": {
      padding: "0px",
    },
  }),
}

function GatorDataTableParameterCell({
  param,
  nodeType,
  readOnly }
) {

  const dispatch = useDispatch();

  const { t } = useTranslation();

  const classes = styles;

  const onDeleteRowData = (param) => {
    dispatch(deleteRow(param.key));
  }
  const gatorData = useSelector((state) => state.gatorStore.gatorRenderData);

  return (
    <td className={classes.headerStyle}>
      <div className={classes.parameterDisplayName}>
        <HvTooltip
            containerId={CONTROL_PANEL_ID}
          title={
            <HvTypography>
              {nodeType === taskNodeTypes.integrator &&
                param?.targetDescription
                ? param?.targetDescription
                : param?.sourceDescription}
            </HvTypography>
          }
          placement="top-start"
        >
          <HvTypography id={`${param.key}${"_"}${"parameter"}`}>
            {nodeType === taskNodeTypes.integrator &&
              param?.targetDisplayName
              ? param.targetDisplayName
              : param.sourceDisplayName}
          </HvTypography>
        </HvTooltip>
        {!readOnly && (
          <HvDropDownMenuWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility}
            id="row_dropdown"
            keepOpened={false}
            dataList={[
              {
                id: "deleteRow",
                label: (
                  <HvTypography
                    variant="selectedNavText"
                    className={classes.FontColStyle}
                  >
                    {t("ControlPanel.DeleteParameter")}
                  </HvTypography>
                ),
                icon: <DeleteIcon color={"#CC0000"} />,
              },
            ]}
            classes={{
              menuList: classes.deleteIcon,
              container: classes.dropDownMenu,
            }}
            onContainerCreation={() => { }}
            onClick={(e, item) => {
              onDeleteRowData(param);
            }}
            disabled={gatorData?.parameters?.length <= 1}
          />
        )}
      </div>
    </td>
  )
}

export default React.memo(GatorDataTableParameterCell);

GatorDataTableParameterCell.propTypes = {
  param: PropTypes.object,
  nodeType: PropTypes.string,
  readOnly: PropTypes.bool

}
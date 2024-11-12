
import React from "react";
import { ICONS } from "@assets/icons/icons";
import PropTypes from "prop-types";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import { HvButtonWrapper, HvDropDownMenuWrapper } from "@core/controls/Wrappers";
import DeleteIcon from "@pages/workflowManagement/components/gatorTaskControlPanel/gatorDataModel/DeleteIcon.jsx";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { deleteColumn } from "@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice.js";
import { displayAutoBind } from "@components/dataModel/autoBind/store/autoBindSlice";
import { css } from '@emotion/css';
import { theme } from "@hitachivantara/uikit-react-core";

const styles = {
  firstColumn: css({
    textAlign: "left",
    minWidth: "120px",
    fontSize: "14px",
    position: "sticky",
    top: 0,
    left: 0,
    backgroundColor: theme.colors.atmo1,
    zIndex: 2,
    paddingLeft: 7,
  }),
  columnTr: css({
    position: "sticky",
    top: 0,
    backgroundColor: theme.colors.atmo1,
    zIndex: 1,
    overflow: "auto",
  }),
  ColumnStyle: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  }),
  typoText:css({
    flex:1
  }),
  columnDisplayName: css({
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "21px",
    letterSpacing: "0.36px",
  }),
  rightContents: css({
    display:'flex',
    alignItems:'center'
  }),
  autoBindIcon: css({
    cursor:'pointer'
  }),
  bindingBtn: css({
    minWidth:'32px',
    padding:'0px',
    "&:hover": {
      background: theme.colors.atmo3
    },
  }),
  FontColStyle: css({
    color: theme.colors.brand,
  }),
  deleteColStyle: css({
    "& .HvListItem-gutters": {
      display: "flex",
      alignItems: "center",
    },
    "& .HvListItem-startAdornment": {
      padding: "0px",
    },
  }),
}

function GatorDataTableHeader({
  readOnly,
  handleAutoBindResponse
}) {
  const gatorData = useSelector((state) => state.gatorStore.gatorRenderData);

  const autoBindClickHandler = (column) => {
    dispatch(displayAutoBind({ includeAutoSaveDraft: false, selectedTargetColumn: column?.sourceDisplayName, callBackFunc: handleAutoBindResponse }));
  }
  const classes = styles;
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const onColumnClick = (column, item) => {
    dispatch(deleteColumn({ columnKey: column?.key, sourceName: column?.sourceDisplayName, description: column.description }));
  }

  return (
    <thead>
      <tr>
        <th className={classes.firstColumn} id="ParametersBtn">
          {t("Parameters")}
        </th>
        {gatorData.columns &&
          gatorData.columns.map((column) => (
            <th key={column.key} className={classes.columnTr}>
              <div className={classes.ColumnStyle}>
                <div className={classes.typoText}>
                  <HvTypography className={classes.columnDisplayName} id={`${column.key}_columnName`}>
                    {column.sourceDisplayName}
                  </HvTypography>
                </div>
                <div className={classes.rightContents}>
                  {!readOnly && (
                    <HvButtonWrapper
                      variant="secondaryGhost"
                      onClick={() => autoBindClickHandler(column)}
                      className={classes.bindingBtn}
                    >
                      <img alt="" src={ICONS.AUTOBIND} className={classes.autoBindIcon} />
                    </HvButtonWrapper>
                  )}
                  {!readOnly && (
                    <HvDropDownMenuWrapper
                      id="col_dropdown"
                      keepOpened={false}
                      dataList={[
                        {
                          id: "deleteCol",
                          label: (
                            <HvTypography variant="selectedNavText" className={classes.FontColStyle}>
                              {t("DELETE_COLUMN")}
                            </HvTypography>
                          ),
                          icon: <DeleteIcon color={"#CC0000"} />,
                        },
                      ]}
                      classes={{ menuList: classes.deleteColStyle }}
                      onClick={(e, item) => onColumnClick(column, item)}
                      disabled={gatorData.columns.length <= 1}
                    />
                  )}
                </div>
              </div>
            </th>
          ))}
      </tr>
    </thead>
  );
};

export default React.memo(GatorDataTableHeader);

GatorDataTableHeader.propTypes = {
  readOnly: PropTypes.bool.isRequired,
  autoBindClickHandler: PropTypes.func.isRequired,
};

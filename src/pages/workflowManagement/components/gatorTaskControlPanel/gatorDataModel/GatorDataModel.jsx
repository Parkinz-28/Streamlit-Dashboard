import React from "react";
import { useTranslation } from "react-i18next";
import useGatorDataModel from "./useGatorDataModel";
import { ICONS } from "@assets/icons/icons";
import {
  HvTypography,
  HvTooltip,
  theme,
} from "@hitachivantara/uikit-react-core";
import DataBindingView from "@components/dataModel/dataBinding/DataBindingView";
import EditDataBindingPopup from "@components/dataModel/dataBinding/EditDataBindingPopup";
import {
  DELETE_COLUMN,
} from "@core/constants";
import GatorTableCell from "./components/GatorTableCell";
import PropTypes from "prop-types";
import { taskNodeTypes } from "@core/enums";
import FormulasWindow from "@components/formulaDialog/FormulasWindow";
import DeleteIcon from "./DeleteIcon";
import { HvDropDownMenuWrapper, HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { css } from "@emotion/css";

function GatorDataModel(props) {
  const {
    handleBinidngBtnClick,
    openDataBindingDialog,
    setOpenDataBindingDialog,
    setUnitValue,
    unitValue,
    setBindingItemData,
    bindingItemData,
    setSourceNodeName,
    sourceNodeName,
    availableNodesForBinding,
    selectedTaskNodeDetails,
    boundDataCallBack,
    gatorData,
    inputMetaDataDetails,
    boundedPathValue,
    handleBindingRightClick,
    handleBindNavigation,
    anchorEl,
    setAnchorEl,
    onDeleteBindingHandler,
    onEditBindingHandler,
    currentParam,
    isPublished,
    openFormulaDialog,
    setOpenFormulaDialog,
    isViewerRole,
    setOpenLargeView,
    onColumnClick,
    rowColAutoScroll,
    onDeleteRowData,
    autoBindClickHandler,
    setSourceNodeId,
    sourceNodeId,
    boundedValue
  } = useGatorDataModel(props);

  let { readOnly, pulledStatus, nodeType } = props;
  const styles = {
    tableRow: css({
      border: `1px solid ${theme.colors.atmo4}`,
      padding: 0,
      width: '243px',
      transform: "scale(0.97)"
    }),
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
    inputOutputContainer: css({
      marginTop: "5px",
      overflowX: "auto",
      height: "calc(100% - 52px)",
    }),
    gatorTable: css({
      borderSpacing: "7px",
      marginTop: -7,
      marginLeft: "auto",
      marginRight: "auto",
    }),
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
    columnDisplayName: css({
      fontSize: "14px",
      fontWeight: 600,
      lineHeight: "21px",
      letterSpacing: "0.36px",
    }),
    headerStyle: css({
      position: "sticky",
      left: 0,
      zIndex: 1,
      backgroundColor: theme.colors.atmo1,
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
    typoText:css({
      flex:1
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
    })
  };
  const classes = styles;
  const { t } = useTranslation();

  const parameters = gatorData.parameters;
  const getGatorTable = () => {

    return (
      <table className={classes.gatorTable}>
        <thead>
          <tr>
            <th className={classes.firstColumn} id="ParametersBtn">{t("Parameters")}</th>
            {gatorData.columns &&
              gatorData.columns.map((column, index) => (
                <th key={column.key} className={classes.columnTr}>
                  <div className={classes.ColumnStyle}>
                    <div className={classes.typoText}>
                    <HvTypography
                      className={classes.columnDisplayName}
                      id={`${column.key}${"_"}${"columnName"}`}
                    >
                      {column.sourceDisplayName}
                    </HvTypography>
                    </div>
                    <div className={classes.rightContents}>
                      {!readOnly && (
                        <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility}
                          variant="secondaryGhost"
                          onClick={() => autoBindClickHandler(column)}
                          className={classes.bindingBtn}
                        >
                          <img
                            alt=""
                            src={ICONS.AUTOBIND}
                            className={classes.autoBindIcon}
                          />
                        </HvButtonWrapper>
                      )}
                    
                    {!readOnly && (
                        <HvDropDownMenuWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility}
                          id="col_dropdown"
                          keepOpened={false}
                          dataList={[
                            {
                              id: "deleteCol",
                              label: (
                                <HvTypography
                                  variant="selectedNavText"
                                  className={classes.FontColStyle}
                                >
                                  {DELETE_COLUMN}
                                </HvTypography>
                              ),
                              icon: <DeleteIcon color={"#CC0000"} />,
                            },
                          ]}
                          classes={{
                            menuList: classes.deleteColStyle,
                          }}
                          onContainerCreation={() => {}}
                          onClick={(e, item) => {
                            onColumnClick(column, item);
                          }}
                          disabled ={gatorData?.columns?.length <=1}
                        />
                      )}
                      </div>
                  </div>
                </th>
              ))}
          </tr>
        </thead>
        <tbody>
          {parameters &&
            parameters.map((param, paramIndex) => (
              <tr key={paramIndex}>
                <td className={classes.headerStyle}>
                  <div className={classes.parameterDisplayName}>
                    <HvTooltip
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
                                {t("DeleteParameter")}
                              </HvTypography>
                            ),
                            icon: <DeleteIcon color={"#CC0000"} />,
                          },
                        ]}
                        classes={{
                          menuList: classes.deleteIcon,
                          container: classes.dropDownMenu,
                        }}
                        onContainerCreation={() => {}}
                        onClick={(e, item) => {
                          onDeleteRowData(param);
                        }}
                        disabled ={gatorData?.parameters?.length <=1}
                      />
                    )}
                  </div>
                </td>
                {gatorData.columns.map((column, index) => {
                  let cellKey = `${column.key}.${param.key}`;

                  return (
                    <GatorTableCell 
                      key={`${column.key}.${param.key}`} 
                      cellKey={cellKey}
                      param={param}
                      column={column}
                      paramIndex={paramIndex}
                      columnIndex={index}
                      nodeType={nodeType}
                      isPublished={isPublished}
                      pulledStatus={pulledStatus}
                      setOpenFormulaDialog={setOpenFormulaDialog}
                      boundedPathValue={boundedPathValue}
                      handleBindNavigation={handleBindNavigation}
                      handleBindingRightClick={handleBindingRightClick}
                      boundedValue={boundedValue}
                      isViewerRole={isViewerRole}
                      readOnly={readOnly}
                      setOpenLargeView={setOpenLargeView}
                      handleBinidngBtnClick={handleBinidngBtnClick}
                      availableNodesForBinding={availableNodesForBinding}
                    />
                  );
                })}
              </tr>
            ))}
        </tbody>
      </table>
    );
  };

  return (
    <div className={classes.inputOutputContainer} id="inputOutput" ref={rowColAutoScroll}>
      <style>
        {`
            #inputOutput::-webkit-scrollbar-track{
            margin-top: 1.9rem;
            margin-left: 14.5rem;
            }`}
      </style>
      {getGatorTable()}
      {openDataBindingDialog && (
        <DataBindingView
          setSourceNodeId={setSourceNodeId}
          sourceNodeId={sourceNodeId}
          openDataBindingDialog={openDataBindingDialog}
          setOpenDataBindingDialog={setOpenDataBindingDialog}
          unitValue={unitValue}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          title={currentParam?.sourceDisplayName}
          isAggregator={false}
          taskLabel={selectedTaskNodeDetails?.data?.label}
          boundDataCallBack={boundDataCallBack}
          valueType={currentParam?.value_type}
          aliasesData={inputMetaDataDetails}
          isVector={true}
        ></DataBindingView>
      )}
      <EditDataBindingPopup
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        onEdit={onEditBindingHandler}
        onDelete={onDeleteBindingHandler}
      />
      {openFormulaDialog && (
        <FormulasWindow
          formulaWindowDisplay={openFormulaDialog}
          updateFormulaWindowDisplay={setOpenFormulaDialog}
          metaData={inputMetaDataDetails}
          readOnly={readOnly}
        ></FormulasWindow>
      )}
    </div>
  );
}

GatorDataModel.propTypes = {
  readOnly: PropTypes.bool,
  pulledStatus: PropTypes.string,
  nodeType: PropTypes.string,
};
export default React.memo(GatorDataModel);

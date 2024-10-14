import React, { useEffect, useState, useMemo } from "react";
import PropTypes from "prop-types";
import { makeStyles } from "@mui/styles";
import { useDispatch, useSelector } from "react-redux";
import { t } from "i18next";
import {
  HvTypography,
  HvTableContainer,
  HvTable,
  HvTableRow,
  HvTableCell,
  HvTableBody,
  HvPagination,
  useHvData,
  useHvPagination,
  HvTableHead,
  HvTableHeader,
  useHvTableSticky,
  HvTooltip,
  HvLoading,
  HvWarningText,
} from "@hitachivantara/uikit-react-core";

import { ICONS } from "@assets/icons/icons";
import { ENERGYFACTOR, ARRESTERTYPE } from "@core/constants";
import { ORIGINAL, CELL, ENERGYCOL, AC_DC_ARRESTOR_GROUP_IDS, AC_ARRESTER_PARAMS, DC_ARRESTER_PARAMS } from "@core/constants.js"; 
import { getParsedValues } from "@core/utilities/dataModelUtilities";
import {
  setIsDirtyArresterTable,
  updateSelectedArresterTableRecord,
} from "@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import useArresterTable from "../useArresterTable";
import { HvButtonWrapper, HvInputWrapper, HvRadioWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { getActualValue } from "@core/services/executionService/ArresterUtils";
import useControlPermissionService from "@core/controls/useControlPermissionService";

const useStyles = makeStyles((theme) => ({
  firstLayout: {
    display: "flex",
    flexDirection: "row",
    height: "auto",
    border: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
    borderRadius: 4,
    boxSizing: "border-box",
    justifyContent: "flex-start",
    flexWrap: "wrap",
    padding: 8,
  },
  titleStyle: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    padding: "0px 0px 0px 32px",
    width: 940,
    height: 32,
    justifyContent: "flex-end",
    marginTop: 10,
  },
  title: {
    width: 100.89,
    height: 18,
  },
  root: {
    display: "flex",
    flexWrap: "wrap",
    "&>span": {
      width: "100px",
      padding: "8px 12px",
      margin: "12px",
      textAlign: "center",
      borderRadius: "4px",
      background: theme.hv.palette.atmosphere.atmo1,
    },
  },
  inputStyle: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    padding: 0,
    width: 225,
    height: 53,
    marginRight: 8,
    borderRadius: 2,
    color: `${theme.hv.palette.accent.acce1}`,
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
      backgroundColor: "none",
    },
    "&.HvBaseInput-inputRoot":{
      width: 'auto',
      marginRight: 8,
    }
  },
  input: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    padding: "0px 5px 0px 0px",
    width: 'auto',
    height: 32,
    borderRadius: 2,
    border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    textAlign: "right",
      marginLeft: 0,
      marginRight: 0
  },
  dropDown: {
    display: "flex",
    marginRight: 8,
    flexDirection: "column",
    alignItems: "flex-start",
    padding: 0,
    width: 225,
    height: 53,
    "& .HvBaseInput-inputRoot":{
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    "& .HvBaseInput-inputBorderContainer": {
      width: 'unset',
    },
    "& .HvBaseInput-inputRootDisabled":{
      background:'none'
    },
    "&.HvBaseDropdown-anchor":{
      width: "unset"
    }
  },
  label: {
    display: "flex",
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 0,
    gap: 10,
    width: 190.5,
    height: 19,
  },
  loader: {
    height: "100%",
  },
  rootHeaderTableRow: {
    height: "32px !important"
  },
  rootTableHeaderAlign: {
    verticalAlign: "bottom",
    border: "0 !important",
    paddingLeft: 5,
    paddingBottom: 5,
    minWidth: 23,
    height: "20px !important",
    background: theme.hv.palette.atmosphere.atmo3,
    "&:first-child": {
      width: 10,
    },
    "& .HvTableHeader-headerContent":{
      justifyContent: 'right',
    }
  },
  bodyTableCell: {
    borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
    lineHeight: 0,
    padding: 0,
    textAlign: "right",
    "& .HvRadio-root": {
      display: "flex",
      justifyContent: "center",
    },
  },
  currentSharingButtonStyles: {
    position: "relative",
    height: 34,
    display: 'flex',
    marginTop: 19,
    border: `1px solid ${theme.hv.palette.accent.acce1}`,
    "&:hover": {
      border: `1px solid ${theme.hv.palette.accent.acce1}`,
    },
  },
  regenerateTable: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: 0,
    height: 260,
  },
  generateTable: {
    border: `1px solid ${theme.hv.palette.accent.acce2}`,
    borderRadius: 2,
    color: `${theme.hv.palette.accent.acce2}`,
    "&:hover": {
      border: `1px solid ${theme.hv.palette.accent.acce2}`,
      borderRadius: 2,
      backgroundColor: `${theme.hv.palette.accent.acce5}`,
    },
  },
  iconStyle: {
    width: "40px",
    height: "50px",
    marginTop: "50px",
    marginBottom: "30px",
  },
  warningStyle: {
    "& .HvTypography-normalText": {
      fontSize: "11.25px",
    },
    "& .HvWarningText-topBorder": {
      borderTop: 0,
      margin: 0,
      height: 25
    },
  },
  radioButton: {
    display: "flex",
    justifyContent: "center",
  },
  urefMinStyles: {
    display: "flex",
    flexDirection: "row",
    paddingTop: 8,
    paddingBottom: 8,
  },
  urefMinLabel: {
    fontWeight: 600,
    fontSize: 12,
    paddingRight: "0.5rem",
  },
  cellData: {
    textOverflow: "ellipsis",
    overflow: "hidden",
    whiteSpace: "nowrap",
    width: "-webkit-fill-available",
    height: 30,
    fontSize: "0.72rem",
    display: "grid",
    alignItems: "center",
    padding: "0px 5px",
  },
  validationError: {
    "& .HvWarningText-topBorder": {
      borderTop: 0,
      margin: 0,
    },
    "& .HvWarningText-show": {
      position: "relative",
      top: 7,
    },
  },
  loaderStyle: {
    height: '200px',
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'center',
  },
  tableRadioButton: {
    height: "30px !important",
    padding: "0px 5px",
  },
  tablePaginationRoot: {
    marginTop: 0,
    marginBottom: 16,
  "&.HvPagination-root .HvPagination-pageSizeInputRoot":{
    border: `1px solid ${theme.hv.palette.atmosphere.atom4}`,
    height: 35
  },
  "& .HvPagination-pageNavigator":{
    height: 35
  },
  "& .HvPagination-pageInfo":{
    height: 35
  }
  },
  inputroot: {
    "&.HvBaseInput-inputRoot":{
      width: 'auto'
    }
  },
  pagiRoot: {
    "& .HvBaseInput-root":{
    "& .HvBaseInput-inputBorderContainer":{
      display: "none"
    }}
  }, 
  readonlyInput: {
    border: 'none',
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    padding: "0px 5px 0px 0px",
    height: 33,
    textAlign: "right",
    "&.HvBaseInput-input":{
      marginLeft: 0,
      width: "50%"
    },
  },
  readonlyInputStyle: {
    width: '11%',
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
      marginRight: 8,
    "& .HvBaseInput-inputRoot": {
      boxShadow: 'none'
    }
  },
  readonly: {
    width: '100%'
  },
  displayName: {
    fontWeight: 600,
  },
  tableContainer: {
    maxHeight: 360,
    paddingBottom: 8,
  },
  tableBorder:{
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
  },
  arresterTypeInput: {
    "& .HvBaseInput-inputRoot": {
      boxShadow: 'none'
    }
  },
}));
const SecondTableSelector = (props) => {
  const classes = useStyles();
  const dispatch = useDispatch();
  const {
    updateValueForCurrentSharingParam,
    onGenerateClick,
    isLoading,
    validationCheckCurrentParams,
    selectedNode,
    isArchivedOrPublished,
    currentSharingParam,
    insertValueToggle,
    generateArresterData
  } = useArresterTable();

  const [data, setData] = useState();
  const [headerValues, setHeaderValues] = useState();
  const [checkedIndex, setCheckedIndex] = useState(null);
  const [urefmin, setUrefmin] = useState();
  const [urefdcmin, setUrefdcmin] = useState();
  const [tableHeaderDisplayName,setTableHeaderDisplayName] = useState({});
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const tempInputMetaData = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.InputMetadata
); 
  let currentIndex = useSelector(
    (store) => store.arresterTableStore.selectedArresterTableRecord?.index
  );
  const { getControlPermissionWithoutContextOutdated } = useControlPermissionService();
  const hasAccess = getControlPermissionWithoutContextOutdated(AccessData.arresterTableAccess.accessId)
  const getArresterTableData = generateArresterData?.Arrester_Table;
  let indexColumn = 0;
  let spliceHeader = [];

  useEffect(() => {
    if (
      getArresterTableData &&
      generateArresterData?.Arrester_Table?.length > 0
    ) {
      setData([...(generateArresterData?.Arrester_Table ?? [])]);
      setHeaderValues(Object.keys(generateArresterData.Arrester_Table[0]));
      if (generateArresterData.hasOwnProperty(t("UREFMIN"))) {
        setUrefmin(generateArresterData?.Urefmin);
      } else {
        setUrefdcmin(generateArresterData?.Urefdcmin);
      }
      setTableHeaderDisplayName(generateArresterData?.meta_data)
    }
  }, [getArresterTableData]);

  if (headerValues) {
    indexColumn = headerValues.indexOf("index");
    spliceHeader = headerValues.splice(indexColumn, 1)[0];
    headerValues.splice(0, 0, spliceHeader);
  }

  let headerDetails = headerValues?.map((e) => {
    if (e === "index") {
      return {
        Header: "",
        accessor: "index",
        width: 50,
        Cell: (cellData) => {
          return (
            <>
              <HvRadioWrapper {...AccessData.arresterTableAccess} accessType={AccessType.readOnly} andAccess = {isPublished}
                name="arrest"
                value={cellData.cell.row.original.index}
                onChange={(e) => {
                  if(hasAccess){
                    setCheckedIndex(cellData.cell.row.original.index);
                    dispatch(
                      updateSelectedArresterTableRecord(
                        unFormatData(cellData.cell?.row?.original?.index)
                      )
                    );
                  }
                }}
                checked={
                  currentIndex && currentIndex !== null
                    ? cellData.cell.row.original.index === currentIndex
                    : cellData.cell.row.original.index === checkedIndex
                }
                className={classes.tableRadioButton}
              />
            </>
          );
        },
      };
    } else if (e === ENERGYCOL) {
      return {
        Header: tableHeaderDisplayName?.table_headers[e],
        accessor: ENERGYCOL,
        width: 150,
        Cell: (cellData) => {
          return (
            <HvTooltip
              title={
                cellData.cell?.row?.original?.EnergyCol?.toString().length > 6 ? (
                  <HvTypography>
                    {cellData.cell.row.original.EnergyCol}
                  </HvTypography>
                ) : (
                  ""
                )
              }
            >
              <HvTypography className={classes.cellData} 
                onClick={(e) => {
                    setCheckedIndex(cellData.cell.row.original.index);
                    dispatch(
                      updateSelectedArresterTableRecord(
                        unFormatData(cellData.cell?.row?.original?.index)
                      )
                    );
                  }}>
                {cellData.cell.row.original.EnergyCol}
              </HvTypography>
            </HvTooltip>
          );
        },
      };
    } else {
      return {
        Header: tableHeaderDisplayName?.table_headers[e],
        accessor: e,
        Cell: (cellData) => {
          return (
            <HvTooltip
              title={
                cellData?.cell?.row?.original[e]?.toString().length > 6 ? (
                  <HvTypography>{cellData.cell.row.original[e]}</HvTypography>
                ) : (
                  ""
                )
              }
            >
              <HvTypography className={classes.cellData}
                onClick={(e) => {
                  if(hasAccess)
                  {
                    setCheckedIndex(cellData.cell.row.original.index);
                    dispatch(
                      updateSelectedArresterTableRecord(
                        unFormatData(cellData.cell?.row?.original?.index)
                      )
                    );
                  }
                }}
              >
                {cellData.cell.row.original[e]}
              </HvTypography>
            </HvTooltip>
          );
        },
      };
    }
  });

  const columns = useMemo(
    () => (headerDetails ? [...headerDetails] : []),
    [data, checkedIndex]
  );

  const {
    getTableProps,
    getTableHeadProps,
    getTableBodyProps,
    prepareRow,
    headerGroups,
    page,
    getHvPaginationProps,
  } = useHvData(
    {
      columns,
      data,
      stickyHeader: true,
      initialState: {
        pageIndex: currentIndex ? Math.ceil(currentIndex / 10) - 1 : 0,
      },
    },
    useHvPagination,
    useHvTableSticky
  );

  const EmptyRow = () => (
    <HvTableRow>
      <HvTableCell colSpan={100}></HvTableCell>
    </HvTableRow>
  );

  const isAcDcFirstGroup = AC_DC_ARRESTOR_GROUP_IDS[0] === props?.groupId;
  const isAcDcSecondGroup = AC_DC_ARRESTOR_GROUP_IDS[1] === props?.groupId;
  let customParams = [];
  if (isAcDcFirstGroup) {
    customParams = AC_ARRESTER_PARAMS
  }
  else if (isAcDcSecondGroup) {
    customParams = DC_ARRESTER_PARAMS
  }
  else {
    customParams = []
  }

  const formatData = (cellRecord) => {
    let record =JSON.parse(JSON.stringify(cellRecord?.row?.values));
    if (record[ENERGYCOL]) {
      record[ENERGYCOL] = parseFloat(record[ENERGYCOL]).toExponential(4);
    }
    customParams.forEach((param) => {
      if (record[param]) {
        record[param] = parseFloat(record[param]).toFixed(4);
      }
    })
    cellRecord.row[ORIGINAL] = record;
    return cellRecord.render(CELL);
  };

  const unFormatData = (cellIndex) => {
    const resultRecord = getArresterTableData.find((data) => {
      return data?.index == cellIndex;
    });
    return resultRecord;
  };
  
  const insertValueAndLengthCheck = !insertValueToggle && Object.keys(generateArresterData).length > 0
  return (
    <div style={{ alignItems: "center" }}>
      <div className={classes.firstLayout}>
        {currentSharingParam.map((e, index) => {
          return (
            <div key={index} className={`${e.groupKey === ENERGYFACTOR ? classes.readonlyInputStyle : e.groupKey === ARRESTERTYPE && classes.arresterTypeInput || ''}`}>
              {e?.value ? (
                <>
                  <HvInputWrapper {...AccessData.arresterTableAccess} accessType={AccessType.readOnly}
                    andAccess={ e.groupKey === ENERGYFACTOR || e.groupKey === ARRESTERTYPE || isPublished }
                    inputProps={{ autocomplete: "off" }}
                    id="second-table-arrester"
                    label={<HvTypography className={classes.displayName}>{e?.displayName}</HvTypography>}
                    value={getActualValue(tempInputMetaData, e?.value?.value)}
                    classes={{
                      label: `${classes.label}`,
                      input: `${e.groupKey === ENERGYFACTOR || isArchivedOrPublished ||  props.isViewerRole ? classes.readonlyInput : classes.input}`,
                    }}
                    className={`${e.groupKey === ENERGYFACTOR ? classes.readonly : classes.inputStyle}`}
                    disableClear={true}
                    onChange={(event) => {
                      updateValueForCurrentSharingParam(
                        e.groupKey,
                        event.target.value,
                        "value"
                      );
                    }}
                    onBlur={(event) => {
                      if (!isArchivedOrPublished && !props.isViewerRole && !(e.groupKey === ARRESTERTYPE || e.groupKey === ENERGYFACTOR)) {
                        let parsedValue = getParsedValues(event?.target?.value)
                        updateValueForCurrentSharingParam(
                          e.groupKey,
                          parsedValue,
                          "value"
                        );
                        validationCheckCurrentParams(selectedNode, index, event.target.value);
                        dispatch(setIsDirtyArresterTable(true));
                      }
                    }}
                  ></HvInputWrapper>
                  {e?.errors && e?.errors.length > 0 && (
                    <div className={classes.warningStyle}>
                      <HvWarningText isVisible={true}>
                        {e?.errors[0]}
                      </HvWarningText>
                    </div>
                  )}
                </>
              ) : (
                <HvInputWrapper {...AccessData.arresterTableAccess} accessType={AccessType.readOnly} andAccess={isPublished}
                  id="second-table"
                  classes={{ label: `${classes.label}` }}
                  className={classes.dropDown}
                  label={<HvTypography className={classes.displayName}>{e?.displayName}</HvTypography>}
                  value={e[e?.groupKey]?.value}
                  disabled={true}
                  inputProps={{ autoComplete: "off" }}
                  singleSelectionToggle={false}
                  onChange={(event) => {
                      let value = event?.label;
                      let key = e?.groupKey;
                      updateValueForCurrentSharingParam(key, value, key);
                  }}
                ></HvInputWrapper>
              )}
            </div>
          );
        })}
        <HvButtonWrapper {...AccessData.arresterTableAccess} accessType={AccessType.enablement} andAccess= {isPublished}
          id="current-sharing-btn"
          className={classes.currentSharingButtonStyles}
          category="secondary"
          onClick={() => {
            props.handleCurrentSharing();
          }}
        >
          {t("CurrentSharing")}
        </HvButtonWrapper>
      </div>
      <div className={classes.urefMinStyles}>
        {urefmin ? (
          <>
            <HvTypography className={classes.urefMinLabel}>
              {t("UREFMIN")}
            </HvTypography>
            <HvTypography>{urefmin?.value}</HvTypography>
          </>
        ) : (
          urefdcmin && (
            <>
              <HvTypography className={classes.urefMinLabel}>
                {t("UREFDCMIN")}
              </HvTypography>
              <HvTypography>{urefdcmin?.value}</HvTypography>
            </>
          )
        )}
      </div>
      { (!props?.isLoading && !isLoading) ?
      <>
      { insertValueAndLengthCheck ? (
        <>
          <HvTableContainer className={classes.tableContainer}>
            <HvTable {...getTableProps()} className={classes.tableBorder}>
              <HvTableHead {...getTableHeadProps()}>
                {headerGroups.map((headerGroup) => (
                  <HvTableRow className={classes.rootHeaderTableRow} {...headerGroup.getHeaderGroupProps()}>
                    {headerGroup.headers.map((col) => (
                      <HvTableHeader
                        classes={{
                          head: classes.rootTableHeaderAlign,
                        }}
                        {...col.getHeaderProps()}
                      >
                        {col.render("Header")}
                      </HvTableHeader>
                    ))}
                  </HvTableRow>
                ))}
              </HvTableHead>
              <HvTableBody {...getTableBodyProps()}>
                {page?.map((row, i) => {
                  if (!row) return <EmptyRow key={i} />;
                  prepareRow(row);
                  return (
                    <HvTableRow {...row.getRowProps()}>
                      {row.cells.map((cell) => (
                        <HvTableCell
                          id="radio-btn-arrester"
                          classes={{
                            body: classes.bodyTableCell,
                          }}
                          {...cell.getCellProps()}
                        >
                          {formatData(cell)}
                        </HvTableCell>
                      ))}
                    </HvTableRow>
                  );
                })}
              </HvTableBody>
            </HvTable>
          </HvTableContainer>
          {page?.length ? (
            <HvPagination id="pagination" classes={{root: classes.pagiRoot}} className={classes.tablePaginationRoot} {...getHvPaginationProps()} />
          ) : undefined}
        </>
      ) : (
        <div className={classes.regenerateTable}>
          <img alt="table-icon" src={ICONS.TABLE} className={classes.iconStyle} />
          <HvButtonWrapper {...AccessData.arresterTableAccess} accessType={AccessType.enablement}
            id="regenerateTableBtn"
            category="secondary"
            classes={{ secondary: classes.generateTable }}
            onClick={() => {
              setCheckedIndex(null);
              onGenerateClick();
            }}
          >
            {t("RegenerateTable")}
          </HvButtonWrapper>
        </div>
      )}
      </>
      : (Object.keys(generateArresterData).length === 0 || props?.isLoading) && 
      <div className={classes.loaderStyle}>
        <HvLoading></HvLoading>
      </div>}
    </div>
  );
};
SecondTableSelector.propTypes = {
  isViewerRole: PropTypes.bool,
  groupId: PropTypes.number,
  isLoading: PropTypes.bool,
  handleCurrentSharing: PropTypes.func
};

SecondTableSelector.defaultProps = {
  isViewerRole: false
}
export default React.memo(SecondTableSelector);

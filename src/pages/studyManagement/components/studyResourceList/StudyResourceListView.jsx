import React, { useState, useMemo, useEffect } from "react";
import useStudyResourceList from "./useStudyResourceList";
import {
  HvEmptyState,
  hvExpandColumn,
  HvGrid,
  HvPagination,
  HvStack,
  HvTable,
  HvTableBody,
  HvTableCell,
  HvTableContainer,
  HvTableHead,
  HvTableHeader,
  HvTableRow,
  HvTag,
  hvTagColumn,
  hvTextColumn,
  HvTypography,
  useHvData,
  useHvPagination,
  useHvRowExpand,
  useHvRowSelection,
  useHvTableSticky,
} from "@hitachivantara/uikit-react-core";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { PRIVILEGES } from "../../../../core/constants";
import { Info } from "@hitachivantara/uikit-react-icons";

const useStyles = makeStyles((theme) => ({
  subElementTitle: {
    display: "flex",
    justifyContent: "flex-start",
    lineHeight: "16px",
    alignItems: "center",
    letterSpacing: "0.36px",
  },

  tableHeaderBgColor: {
    backgroundColor: theme.palette.atmo3,
    "& .HvTableHeader-head": {
      background: "none",
    },
  },
  subElementContent: {
    padding: "10px 0",
    textAlign: "left",
  },
  subElementContainer: {
    padding: "10px 0",
  },
  expandCell: {
    "& .HvOverflowTooltip-tooltipAnchor": {
      visibility: "hidden",
    },
    "& .HvTableCell-variantNone": {
      "& .MuiButtonBase-root": {
        top: "10px",
        transform: "rotate(90deg)",
      },
    },

    "&.HvTableRow-expanded": {
      "& .HvTableCell-variantNone": {
        "& .MuiButtonBase-root": {
          transform: "rotate(180deg)",
        },
      },
    },
    "& .HvTableCell-root": {
      paddingBottom: "0",
      paddingTop: "0",
    },
  },

  columnsNameContent: {
    alignSelf: "center",
  },
  chip: {
    height: "20px",
    marginRight: "5px",
    marginTop: "4px",
  },
  Active: { color: theme.hv.palette.semantic.sema1 },
  Draft: { color: theme.hv.palette.base.base2 },
  Archived: { color: theme.hv.palette.atmosphere.atmo5 },
  Disabled: { color: theme.hv.palette.atmosphere.atmo5 },
  pageSizeOptions: {
    position: "relative",
    paddingTop: "16px",
  },
  pageNavigator: {
    justifyContent: "center",
  },
  columnsNameCell: {
    display: "flex",
  },
  columnsNameImg: {
    alignSelf: "center",
    paddingRight: "10px",
  },
  tableHeaderContainer: {
    maxHeight: 600,
  },
  tableCell: {
    paddingBottom: 0,
    paddingTop: 0,
    textAlign: "center",
    height: 100,
  },
  tableContentRow: {
    background: theme.palette.atmo1,
  },
  tableContentRowDisplay: {
    display: "none",
  },
  tableHeaderRowStyle: {
    "& .HvTableHeader-head ": {
      paddingTop: "16px",
    },
    "& .HvTableHeader-headerText": {
      fontSize: "14px",
    },
  },
  searchEmptyStyle: {
    paddingTop: "50px",
    "& .HvEmptyState-textContainer": {
      wordWrap: "break-word",
    },
  },
}));

function StudyResourceListView(props) {
  const { searchValue } = props;
  const classes = useStyles();
  const theme = useTheme();
  const { t } = useTranslation();

  const {
    pageSize,
    data,
    pageSizeOptions,
    page,
    numPages,
    columns,
    setPage,
    setPageSize,
    editStudyGroupResources,
    applicationRoles,
    studiesRoles,
    clickableResourceRow,
  } = useStudyResourceList(props, classes);
  const {
    getTableProps,
    getTableHeadProps,
    getTableBodyProps,
    prepareRow,
    headerGroups,
    rows,
  } = useHvData(
    {
      columns,
      data,
      disableCreateExpandButton: true,
      stickyHeader: true,
    },
    useHvRowExpand,
    useHvPagination,
    useHvTableSticky
  );

  return (
    <>
      {data.length ? (
        <HvTableContainer className={classes.tableHeaderContainer}>
          <HvTable {...getTableProps()}>
            <HvTableHead
              {...getTableHeadProps()}
              className={classes.tableHeaderBgColor}
            >
              {headerGroups.map((headerGroup) => (
                <HvTableRow
                  {...headerGroup.getHeaderGroupProps()}
                  className={classes.tableHeaderRowStyle}
                >
                  {headerGroup.headers.map((col) => (
                    <HvTableHeader {...col.getHeaderProps()}>
                      {col.render("Header")}
                    </HvTableHeader>
                  ))}
                </HvTableRow>
              ))}
            </HvTableHead>
            <HvTableBody {...getTableBodyProps()}>
              {rows.map((row) => {
                prepareRow(row);
                return (
                  <React.Fragment key={row.id}>
                    <HvTableRow
                      {...row.getRowProps()}
                      className={classes.expandCell}
                      onClick={
                        applicationRoles?.privileges?.includes(
                          PRIVILEGES.APPLICATION.NEW_RESOURCE
                        ) || clickableResourceRow
                          ? (e) => {
                              editStudyGroupResources(e, row.original);
                            }
                          : ""
                      }
                    >
                      {row.cells.map((cell) => (
                        <HvTableCell {...cell.getCellProps()}>
                          {cell.render("Cell")}
                        </HvTableCell>
                      ))}
                    </HvTableRow>
                    <HvTableRow
                      className={`${classes.tableContentRow} ${
                        row.isExpanded ? "" : classes.tableContentRowDisplay
                      }`}
                    >
                      <HvTableCell className={classes.tableCell} colSpan="100%">
                        <div className={classes.subElementContainer}>
                          <HvGrid item xs={4} sm={4} md={12} lg={12} xl={12}>
                            <HvGrid item xs={4} sm={4} md={12} lg={12} xl={12}>
                              <HvTypography
                                variant="highlightText"
                                component="h5"
                                className={classes.subElementTitle}
                              >
                                {t("DescriptionAreaLabel")}
                              </HvTypography>
                              <HvStack
                                direction="row"
                                className={classes.subElementContent}
                              >
                                {row.original.description}
                              </HvStack>
                            </HvGrid>
                            <HvGrid item xs={4} sm={4} md={12} lg={12} xl={12}>
                              <HvTypography
                                variant="highlightText"
                                component="h5"
                                className={classes.subElementTitle}
                              >
                                {t("TagsLabel")}
                              </HvTypography>
                              <HvStack
                                direction="row"
                                className={classes.subElementContent}
                              >
                                {row.original.tags.map((tag) => {
                                  return (
                                    <HvTag
                                      key={tag.name}
                                      className={classes.chip}
                                      label={tag.name + ": " + tag.value}
                                    ></HvTag>
                                  );
                                })}
                              </HvStack>
                            </HvGrid>
                          </HvGrid>
                        </div>
                      </HvTableCell>
                    </HvTableRow>
                  </React.Fragment>
                );
              })}
            </HvTableBody>
          </HvTable>
        </HvTableContainer>
      ) : (
        <HvEmptyState
          className={classes.searchEmptyStyle}
          title={`${t("YourSearch")} - "${searchValue}" - ${t("NotMatch")} `}
          icon={<Info />}
        />
      )}

      {data.length ? (
        <HvPagination
          id="resourceListPagination"
          pages={numPages}
          page={page}
          canPrevious={page > 0}
          canNext={page < numPages - 1}
          pageSize={pageSize}
          pageSizeOptions={pageSizeOptions}
          onPageChange={(value) => setPage(value)}
          onPageSizeChange={(value) => setPageSize(value)}
          classes={{
            pageSizeOptions: classes.pageSizeOptions,
            root: classes.pageNavigator,
          }}
          labels={{ pageSizeEntryName: t("ResourceListPaginationLable") }}
        />
      ) : (
        ""
      )}
    </>
  );
}

StudyResourceListView.propTypes = {
  resourceList: PropTypes.array,
  onRowSelection: PropTypes.func,
  searchValue: PropTypes.string,
};

StudyResourceListView.defaultProps = {};

export default StudyResourceListView;

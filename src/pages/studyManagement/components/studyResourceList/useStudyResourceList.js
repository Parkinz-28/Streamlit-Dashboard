import React, { useState, useMemo, useEffect } from "react";
import { hvExpandColumn, hvTextColumn } from "@hitachivantara/uikit-react-core";
import { ICONS } from "../../../../assets/icons/icons";
// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useStudyResourceList = (props, classes) => {
    const { resourceList } = props;
    const [pageSize, setPageSize] = useState(25);
    const pageSizeOptions = [10, 25, 50, 100];
    const [page, setPage] = useState(0);
    const [numPages, setNumPages] = useState(0);


    const getColumns = () => [
        hvTextColumn({
            Header: "Name",
            accessor: "resource_name",
            cellType: "alpha-numeric",
            Cell: (cellData) => {
                return (
                    <div>
                        <div style={{ alignSelf: "center", paddingRight: "10px" }}>{cellData.row.original.task_type == 'Data Model' ? <img src={ICONS.DATAMODEL} /> : <img src={ICONS.COMPUTINGTASK} />}</div>
                        <div style={{ alignSelf: "center" }}>
                            {`${cellData.cell.value}`}
                        </div>
                    </div>
                );
            }
        }),
        hvTextColumn({
            Header: "Type", accessor: "task_type",
            Cell: (cellData) => {
                return (
                    <div>
                        {`${cellData.cell.value}`}
                    </div>
                );
            }
        }),
        hvTextColumn({
            Header: "Status", accessor: "status",
            Cell: (cellData) => {
                return (
                    <div className={classes[cellData.cell.value]}>
                        {`${cellData.cell.value}`}
                    </div>
                );
            }
        }),
        hvExpandColumn(
            { Header: "", accessor: "expand", style: { Width: "1px" }, variant: "none" },
            "expand",
            "collapse",
            () => true
        )
    ];

    useEffect(() => {
        setNumPages(resourceList?.length ? Math.ceil(resourceList.length / pageSize) : 0);
        let filterData = resourceList.slice(pageSize * page, pageSize * (page + 1));
        setData(filterData);
    }, [resourceList]);

    useEffect(() => {
        setNumPages(resourceList?.length ? Math.ceil(resourceList.length / pageSize) : 0);
        let filterData = resourceList.slice(pageSize * page, pageSize * (page + 1));
        setData(filterData);
    }, [pageSize, page]);

    const columns = useMemo(() => {
        return getColumns();
    }, []);

    const [data, setData] = useState(resourceList ?? [].slice(pageSize * page, pageSize * (page + 1)));
    return { pageSize, data, pageSizeOptions, page, numPages, columns, setPage, setPageSize };
}

export default useStudyResourceList;
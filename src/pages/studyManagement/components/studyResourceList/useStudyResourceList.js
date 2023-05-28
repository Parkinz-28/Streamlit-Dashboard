import React, { useState, useMemo, useEffect } from "react";
import { hvExpandColumn, hvTextColumn } from "@hitachivantara/uikit-react-core";
import { ICONS } from "../../../../assets/icons/icons";
import { DATAMODEL } from "../../../../core/constants";
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { PRIVILEGES } from "../../../../core/constants";
import { checkStudyPrivileges } from "../../../../core/utilities/privileges";
// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useStudyResourceList = (props, classes) => {
    const { resourceList, selectedStudyData } = props;
    const [pageSize, setPageSize] = useState(25);
    const pageSizeOptions = [10, 25, 50, 100];
    const [page, setPage] = useState(0);
    const [numPages, setNumPages] = useState(0);
    const { t } = useTranslation();
    const [applicationRoles, setApplicationRoles] = useState("");
    const [studiesRoles, setStudiesRoles] = useState("");
    const [clickableResourceRow, setClickableResourceRow] = useState("");
    const roles = useSelector((appSlice) => appSlice.appPrivileges);

    const editStudyGroupResources = (event, selectedResource) => {
        if (event.target.className == 'HvIconBase-root HvIconBase-xs' || event.target.parentElement.className == 'HvIconBase-root HvIconBase-xs') {
            return false;
        }
        if (props.onRowSelection) {
            props.onRowSelection(selectedResource);
        }
    }


    const getColumns = () => [
        hvTextColumn({
            Header: t('ResourceHeaderName'),
            accessor: "resource_name",
            cellType: "alpha-numeric",
            Cell: (cellData) => {
                return (
                    <div className={classes.columnsNameCell}>
                        <div className={classes.columnsNameImg}>{cellData.row.original.task_type == DATAMODEL ? <img src={ICONS.DATAMODEL} /> : <img src={ICONS.COMPUTINGTASK} />}</div>
                        <div className={classes.columnsNameContent}>
                            {`${cellData.cell.value}`}
                        </div>
                    </div>
                );
            }
        }),
        hvTextColumn({
            Header: t('Type'),
            accessor: "task_type",
            Cell: (cellData) => {
                return (
                    <div>
                        {`${cellData.cell.value}`}
                    </div>
                );
            }
        }),
        hvTextColumn({
            Header: t('ResourceHeaderState'),
            accessor: "status",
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
        if (roles?.application?.length > 0) {
            setApplicationRoles(roles?.application[0]);
        }
        if (roles?.studies?.length > 0) {
            let clickableResourceRow = getClickableResourceRowRoles(roles?.studies);
            setClickableResourceRow(clickableResourceRow)
        }
        setNumPages(resourceList?.length ? Math.ceil(resourceList.length / pageSize) : 0);
        let filterData = resourceList.slice(pageSize * page, pageSize * (page + 1));
        setData(filterData);
    }, [resourceList]);

    useEffect(() => {
        setNumPages(resourceList?.length ? Math.ceil(resourceList.length / pageSize) : 0);
        let filterData = resourceList.slice(pageSize * page, pageSize * (page + 1));
        setData(filterData);
    }, [pageSize, page]);

    const getClickableResourceRowRoles = (studies) => {
        const selectedStudy = getStudies(studies);
        return (checkStudyPrivileges(selectedStudy, PRIVILEGES.STUDIES.NEW_RESOURCE, selectedStudyData))
    };
    const getStudies = (studies) => {
        const selectedStudy = studies.filter(element => {
            return element.scope_id === selectedStudyData?.study_id;
        })
        return selectedStudy;
    };
    const columns = useMemo(() => {
        return getColumns();
    }, []);

    const [data, setData] = useState(resourceList ?? [].slice(pageSize * page, pageSize * (page + 1)));
    return {
        pageSize, data, pageSizeOptions, page, numPages, columns, setPage, setPageSize, editStudyGroupResources, applicationRoles,
        studiesRoles,
        clickableResourceRow
    };
}

export default useStudyResourceList;
import React, { useEffect } from "react";
import { useMsal } from "@azure/msal-react";
import { makeStyles, useTheme } from "@mui/styles";
import PropTypes from "prop-types";
import {
    HvContainer,
    HvPagination,
    useHvData,
    useHvGlobalFilter,
    useHvPagination,
    HvGrid,
    HvTypography,
    HvLoading,
    HvButton,
    HvEmptyState
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import { Info, Close } from "@hitachivantara/uikit-react-icons";
import useUserList from "./useUserList";
import UserList from "./UserList";
import ProfilePic from "../profilePic/ProfilePic";
import { MAX_ITEMS_IN_PAGE } from "../../core/config";
import { t } from "i18next";
import RevokeMemberDialogView from "./revokeMember/RevokeMemberDialogView"
import SnackBarView from "../snackBar/SnackBarView";
import { PROJECT_MANAGER } from "../../core/constants";

const useStyles = makeStyles((theme) => ({
    containerClass: {
        padding: 0,
        "& .HvContainer-root": {
            paddingRight: 0
        }
    },
    pageSizeOptions: {
        position: "relative",
        paddingTop: "16px"
    },
    pageNavigator: {
        justifyContent: "center"
    },
    paddingTop: {
        paddingTop: "8px"
    },
    noTextContainer: {
        display: "flex",
        borderLeft: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        justifyContent: 'center'
    },
    loaderContainer: {
        verticalAlign: "middle",
        display: "flex",
        justifyContent: "center",
        marginTop: "100px"
    }
}));



const UserListView = (props) => {
    const classes = useStyles();
    const { t } = useTranslation();
    const msal = useMsal();
    const pageSizeOptions = [10, 25, 50, 100];

    let getTableData = (theme) => {
        let tableData = [
            {
                Header: "Profile",
                accessor: "Profile",
                style: { width: 40, paddingLeft: "10px" },
                Cell: (cellData) => {
                    return (<>
                        <ProfilePic value={cellData.cell.row.original.userID} />
                    </>
                    )
                },
            },
            { Header: "Name", accessor: "name", style: { width: "30%", paddingLeft: "10px" } },
            {
                Header: "Email",
                accessor: "email",
                Cell: (cellData) => {
                    return (
                        <p><a href={`mailto:${cellData.cell.row.original.email}`}>{cellData.cell.row.original.email}</a></p>
                    )
                },
            },
            {
                Header: "button",
                accessor: "button",
                style: { width: 40, paddingRight: "15px" },
                Cell: (cellData) => {
                    return (
                        <>
                            {(props.applicationRoles[0]?.privileges.includes(t("RemovingMembersProject")) || props.projectRoles[0]?.privileges.includes(t("RemovingMembersProject"))) ?
                                cellData?.cell?.row?.original?.userID?.user_id === msal.instance?.getActiveAccount()?.idTokenClaims?.oid || (instance?.data?.length <= 1 && cellData?.cell?.row?.original.userID.role === PROJECT_MANAGER) ?
                                    <></>
                                    :
                                    < HvButton icon aria-label="Close" id="Close" onClick={(e) => setCurrentRow(cellData.cell)}>
                                        <Close />
                                    </HvButton> : ""}
                        </>
                    );
                }
            }
        ];
        return tableData;
    }
    const tableData = getTableData(useTheme())

    const { data, isLoading, columns, setCurrentRow, openRevoke, hideNewMemberDialog, rowValue, handleListRefresh, openSnack, variant, snackMessage, handleSnackClose } = useUserList(props, tableData);

    const instance = useHvData(
        {
            data,
            columns,
            initialState: { pageSize: MAX_ITEMS_IN_PAGE },
        },
        useHvGlobalFilter,
        useHvPagination
    );

    const canRemoveUserProject = (props.applicationRoles[0]?.privileges.includes("ASSIGNPROJECT_ROLES") || props.projectRoles[0]?.privileges.includes("ASSIGNPROJECT_ROLES")) ? true : false

    useEffect(() => {
        instance?.setGlobalFilter(props.searchString);
    }, [props.searchString]);

    return (
        <>
            {!isLoading
                ?
                instance.state?.globalFilter?.length && !instance.page?.length
                    ? <HvGrid className={classes.noTextContainer}>
                        <HvEmptyState
                            title={`${t('YourSearch')} - "${instance.state?.globalFilter}" - ${t('NotMatch')}`}
                            icon={<Info />} />
                    </HvGrid>
                    : instance.page?.length
                        ?
                        <HvContainer className={classes.containerClass}>
                            <UserList instance={instance} isLoading={isLoading} />
                            {props.pagination && <HvPagination classes={{ pageSizeOptions: classes.pageSizeOptions, root: classes.pageNavigator }} pageSizeOptions={pageSizeOptions} {...instance.getHvPaginationProps()} />
                            }                </HvContainer>
                        : <HvGrid className={classes.noTextContainer}>
                            <Info /> <HvGrid >
                                <HvTypography className={classes.paddingTop} variant="highlightText">{t('NoUserFound')}</HvTypography>
                            </HvGrid>
                        </HvGrid>
                : <div className={classes.loaderContainer}>
                    <HvLoading />
                </div>
            }
            {
                openRevoke && <RevokeMemberDialogView openDialog={openRevoke} close={hideNewMemberDialog} refreshList={handleListRefresh} rowValue={rowValue} />
            }
            <SnackBarView
                openSnack={openSnack}
                handleSnackClose={handleSnackClose}
                snackMessage={snackMessage}
                variant={variant}
            />
        </>
    )
};
UserListView.propTypes = {
    canRemoveUser: PropTypes.bool,
}
UserListView.defaultProps = {
    canRemoveUser: true
}
export default UserListView;

import React from "react";
import {
    HvDialog,
    HvDialogTitle,
    HvDialogContent,
    HvTypography,
    HvInput,
    HvDialogActions,
    HvButton,
    HvLabel,
    HvTooltip,
    HvGrid,
    HvListItem,
    HvListContainer,
    HvSuggestions,
    HvBaseInput,
    HvFormElement,
    HvDropdown,
    HvLoading
} from "@hitachivantara/uikit-react-core";
import { ICONS } from "@assets/icons/icons";
import { Add } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { OWNER_DESCRIPTION, EDITOR_DESCRIPTION, VIEWER, EDITOR, OWNER, PROJECT_MEMBER_DESCRIPTION, PROJECT_ROLE_DESCRIPTION } from "@core/constants";
import useProjectMemberDialog from "./useProjectMemberDialog";
import ProfilePic from "@components/profilePic/ProfilePic";
import { Controller } from "react-hook-form";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";

const useStyles = makeStyles((theme) => ({
    dialogPopUp: {
        "& .HvDialog-paper": {
            maxWidth: "800px",
            maxHeight: "610px",
            borderRadius: 4,
            overflow: "hidden"
        },
        "& .HvDialog-closeButton": {
            minWidth: "auto ",
        },
    },
    dialogTitle: {
        paddingTop: "20px",
        marginBottom: "15px",
        fontSize: "16px",
        borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
    },
    dialogContent: {
        overflowY: "auto"
    },
    searchButton: {
        margin: "0px 0px 0px -5px",
        "& .HvInput-adornmentsBox": {
            display: "none"
        }
    },
    searchAdd: {
        display: "flex",
        ".HvButton-ghost.HvButton-ghostDisabled": {
            border: theme.hv.palette.atmosphere.atmo3
        }
    },
    searchAddButton: {
        margin: "-54px 0px 0px 632px",
        border: `1px solid ${theme.hv.palette.accent.acce1}`
    },
    addButton: {
        margin: "-54px 0px 0px 622px",
        border: `1px solid ${theme.hv.palette.accent.acce1}`
    },
    searchAddMemberButton: {
        width: "400px",
        margin: "50px 0px 0px -193px",
        "& .HvInput-adornmentsBox": {
            display: "none"
        }
    },
    searchAddMemberInput: {
        display: "flex",
        margin: "-45px 0px 0px 187px"
    },
    memberLabel: {
        margin: "12px 180px 0px -5px",
        fontSize: "14px"
    },
    RoleDescription: {
        margin: "12px 0px 0px 0px",
        fontSize: "14px"
    },
    ProjectRole: {
        margin: "12px 0px 0px 150px",
        fontSize: "14px"
    },
    columnLabel: {
        fontSize: "14px",
        position: "sticky",
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        zIndex: 2,
        margin: "-11px 0px 0px -198px",
        fontWeight: "bold"
    },
    columnLabel2: {
        fontSize: "14px",
        position: "sticky",
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        margin: "0px 0px 0px 0px",
        fontWeight: "bold",
        display: "flex"
    },
    columnLabel3: {
        fontSize: "14px",
        position: "sticky",
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        zIndex: 2,
        margin: "0px  0px 0px 21px",
        fontWeight: "bold",
        display: "flex"
    },
    columnSearchLabel: {
        fontSize: "14px",
        position: "sticky",
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        zIndex: 2,
        margin: "-8px 0px 0px -7px",
        fontWeight: "bold",
        display: "flex"
    },
    columnSearchLabel2: {
        fontSize: "14px",
        position: "sticky",
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        zIndex: 2,
        margin: "0px 0px 0px 0px",
        fontWeight: "bold",
        display: "flex"
    },
    columnSearchLabel3: {
        fontSize: "14px",
        position: "sticky",
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        zIndex: 2,
        margin: "0px  0px 0px 20px",
        fontWeight: "bold",
        display: "flex"
    },
    columnTextFont: {
        fontSize: "14px",
        position: "sticky",
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        fontWeight: "bold"
    },
    columnAddLabel: {
        fontSize: "14px",
        position: "sticky",
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        zIndex: 2,
        margin: "-11px 202px 0px -225px",
        fontWeight: "bold"
    },
    columnAddLabel2: {
        fontSize: "14px",
        position: "sticky",
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        margin: "0px 0px 0px -206px",
        fontWeight: "bold",
        display: "flex"
    },
    columnAddLabel3: {
        fontSize: "14px",
        position: "sticky",
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        zIndex: 2,
        margin: "0px 0px 0px 8px",
        fontWeight: "bold",
        display: "flex"
    },
    infoIcon: {
        margin: "48px 0px 0px 5px"
    },
    infoText: {
        margin: "58px 0px 0px 0px",
        flex: "none"
    },
    infoRoleIcon: {
        margin: "5px 0px 0px 2px",
    },
    actionStyle: {
        "&.HvDialogActions-root": {
            borderTop: `1px solid${theme.hv.palette.atmosphere.atmo4}`,
            padding: "15px",
            margin: "0px 8px 0px 0px"
        }
    },
    rowDetails: {
        display: "flex",
        margin: "-7px 0px 0px 0px"
    },
    profilePic: {
        display: "flex",
        margin: "10px 0px 0px -5px"
    },
    bodyDetails: {
        overflow: "auto"
    },
    roleDetails: {
        display: "flex",
        width: "280px",
        border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        margin: "14px 0px 0px 0px",
        height: "32px",
        borderRadius: "2px"
    },
    userNameDetails: {
        margin: "12px 70px 0px 5px",
        fontSize: "14px",
        fontWeight: "bold",
    },
    projectRoleName: {
        display: "flex",
        width: "180px",
        margin: "12px 0px 0px 20px",
        borderRadius: "2px",
        "& .HvBaseDropdown-selection": {
            height: "32px",
        }

    },
    projectRoleDescription: {
        margin: "12px 0px 0px 0px",
        display: "flex",
        width: "280px",
        border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        borderRadius: "2px",
        "& .HvInput-inputBorderContainer": {
            display: "contents"
        }
    },
    userSearchNameDetails: {
        margin: "12px 88px 0px 5px",
        fontSize: "14px",
        fontWeight: "bold",
    },
    projectSearchRoleName: {
        display: "flex",
        width: "180px",
        border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        margin: "12px 0px 0px 20px",
        height: "35px",
        borderRadius: "2px",
        "& .HvBaseDropdown-selection": {
            height: "32px"
        }
    },
    projectSearchRoleDescription: {
        margin: "12px 0px 0px 0px",
        display: "flex",
        width: "280px",
        border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        borderRadius: "2px",
        "& .HvInput-inputBorderContainer": {
            display: "contents"
        }
    },
    userAddNameDetails: {
        margin: "12px 88px 0px 5px",
        fontSize: "14px",
        fontWeight: "bold",
    },
    projectAddRoleName: {
        display: "flex",
        width: "180px",
        margin: "12px 0px 0px 8px",
        height: "35px",
        borderRadius: "2px",
        "& .HvBaseDropdown-selection": {
            height: "32px",
        }
    },
    projectAddRoleDescription: {
        margin: "12px 5px 0px -207px",
        display: "flex",
        width: "280px",
        border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        borderRadius: "2px",
        "& .HvInput-inputBorderContainer": {
            display: "contents"
        }
    },
    dialogHeaderBorder: {
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        paddingBottom: 12,
        "&.HvDialogContent-root": {
            paddingTop: 9,
        },
    },
    searchResult: {
        position: "absolute",
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        width: "100%",
        zIndex: "1000",
        maxHeight: "200px",
        overflowY: "auto",
        boxShadow: "0px 4px 6px rgba(0,0,0,0,1)",
        marginTop: "4px"
    },
    searchResultItem: {
        padding: "8px",
        borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        cursor: "pointer",
        "&:hover": {
            backgroundColor: theme.hv.palette.atmosphere.atmo3
        }
    },
    suggestInput: {
        "& .HvSuggestions-list": {
            width: "260px",
            height: "280px",
            overflowY: "auto",
            margin: "85px 0px 0px -250px"
        }
    },
    suggestInputValue: {
        "& .HvSuggestions-list": {
            width: "260px",
            height: "280px",
            overflowY: "auto",
            margin: "35px 0px 0px -161px"
        }
    },
    errorDisplay: {
        "& .HvWarningText-defaultIcon": {
            minWidth: "0px",
        },
        "& .HvBaseInput-inputRoot": {
            backgroundColor: theme.hv.palette.atmosphere.atmo6,
            border: `1px solid ${theme.hv.palette.atmosphere.atmo7}`,
        },
        "& .HvBaseInput-inputRootFocused": {
            boxShadow: "none",
        },
    },
    contentScrollStyle: {
        "@media (min-height: 600px)": {
            maxHeight: "calc(358px - ((533px - 100vh) / 2))",
        },
        "@media (min-height: 1000px)": {
            maxHeight: "calc(370px - ((533px - 90vh) / 2))",
        },
        "@media (min-height: 1200px)": {
            maxHeight: "calc(370px - ((600px - 80vh) / 2))",
        },
        "@media (min-height: 1400px)": {
            maxHeight: "calc(370px - ((600px - 90vh) / 2))",
        },
        "@media (max-height: 599px)": {
            maxHeight: "calc(380px - ((650px - 100vh) / 2))",
        },
        "@media (max-height: 502px)": {
            maxHeight: "calc(380px - ((750px - 100vh) / 2))",
        },
        "@media (max-height: 399px)": {
            maxHeight: "calc(330px - ((850px - 100vh) / 2))",
        },
        overflowY: "auto"
    },
    dropDownList: {
        "& .HvDropdownList-listContainer": {
            padding: 10,
        },
        "& .HvListItem-gutters": {
            padding: 0
        }
    },
    loader: {
        width: 500,
        height: 200,
        margin: "80px 0px 0px 135px"
    },
    roleDescInfo: {
        margin: "-7px 0px 0px 0px"
    },
    projectRoleInfo: {
        margin: "-7px 0px 0px 0px"
    }
}));

const ProjectMemberDialog = (props) => {
    const {
        openAddMember,
        onAddMemberClick,
        searchProjectMembers,
        closeProjectMemberDialog,
        searchAllMember,
        searchValueChange,
        filteredResult,
        handleAutoSuggestion,
        searchList,
        inputRef,
        showExpressionExpanded,
        getExpressionSuggestions,
        handleSelectedValue,
        setExpanded,
        expanded,
        selectedMember,
        handleSubmit,
        onSubmit,
        control,
        setValue,
        parseStatus,
        parseStatusMessage,
        roleDescValue,
        selectedRoleValue,
        setSelectedRoleValue,
        setRoleDescValue,
        setIsDirty,
        newMemberAdded,
        searchExpanded,
        searchProjectMember,
        searchMemberList,
        searchValueMemberChange,
        filteredMemberList,
        handleSelectedSearchValue,
        setSearchExpanded,
        searchFlag,
        filteredMemberUserRole,
        handleSearchAutoSuggestion,
        members,
        setMergedMemberList,
        newMemberListArray,
        openConfirmationwindow,
        setOpenConfirmationWindow,
        updateProjectRole,
        updateProjectRoleDes
    } = useProjectMemberDialog(props);
    const classes = useStyles();
    const appStyles = defaultAppStyles();
    const { t } = useTranslation();

    const getToolTipContent = (PROJECT_ROLE_DESCRIPTION) => {
        return (
            <div>
                {PROJECT_ROLE_DESCRIPTION.map((e) => (
                    <div>
                        <HvTypography>
                            <li>{e}</li>
                        </HvTypography>
                    </div>
                ))}
            </div>
        );
    };

    const getUserName = (givenName, familyName) => {
        return givenName + ' ' + familyName
    }

    const getProfilePic = (user_id, given_name, family_name) => {
        const userInfo = { user_id, given_name, family_name }
        return userInfo
    }

    const projectDropdownValues = [
        { label: t("VIEWER"), value: t("VIEWER") },
        { label: t("Editor"), value: t("Editor") },
        { label: t("Owner"), value: t("Owner") }
    ];

    const getSearchAddMemberBox = () => {
        return <div className={classes.searchAddMemberInput}>
            <HvInput
                id="search"
                type="search"
                placeholder="Invite GridStar user..."
                value={searchAllMember}
                inputRef={inputRef}
                onChange={searchValueChange}
                onClick={(e, val) => { getExpressionSuggestions(val) }}
                suggestionListCallback={(val) => handleAutoSuggestion(val)}
                className={`${appStyles.inputDefaultStyle} ${classes.searchAddMemberButton}`}
            ></HvInput>
            <HvSuggestions
                className={classes.suggestInput}
                anchorEl={inputRef?.current?.parentElement}
                expanded={expanded && showExpressionExpanded && filteredResult?.length > 0}
                onSuggestionSelected={(e, val) => handleSelectedValue(val)}
                onClose={() => setExpanded(false)}
                suggestionValues={filteredResult}
            />
            <img alt="user-info" src={ICONS.INFO} className={classes.infoIcon}></img>
            <HvTypography className={classes.infoText}>{t("FindUser")}</HvTypography>
        </div>
    }

    const getSearchedMember = () => {
        return <tbody>
            {newMemberListArray?.filter(role => role?.user_id === filteredMemberUserRole?.user_id)?.map((role, index) => (
                <tr key={role?.user_id}>
                    <td className={classes.profilePic}>
                        <span>
                            <ProfilePic value={getProfilePic(role?.user_id, role?.app_user?.given_name, role?.app_user?.family_name)}></ProfilePic>
                        </span>
                        <HvTypography className={openAddMember ? classes.userAddNameDetails
                            : searchFlag ? classes.userSearchNameDetails : classes.userNameDetails}>{getUserName(role?.app_user?.given_name, role?.app_user?.family_name)}</HvTypography>
                    </td>
                    <td>
                        <HvInput
                            key={index}
                            className={openAddMember ? classes.projectAddRoleDescription : searchFlag ? classes.projectSearchRoleDescription : classes.projectRoleDescription}
                            value={role?.role_desc}
                            onBlur={(evt) => {
                                const value = evt.target.value
                                updateProjectRoleDes(value, index)
                            }}
                            onChange={(event) => {
                                const value = event.target.value
                                updateProjectRoleDes(value, index)
                                setIsDirty(true);
                            }}
                        />
                    </td>
                    <td>
                        <Controller
                            name={`projectRole${index}`}
                            control={control}
                            render={({ field: { name } }) => (
                                <HvDropdown
                                    className={openAddMember ? classes.projectAddRoleName : searchFlag ? classes.projectSearchRoleName : classes.projectRoleName}
                                    name={name}
                                    status={parseStatus(name)}
                                    statusMessage={parseStatusMessage(name)}
                                    values={projectDropdownValues.map(item =>
                                    ({
                                        label: item.label,
                                        value: item.value,
                                        selected: item.value === role?.project_role
                                    })
                                    )}
                                    onChange={(selection) => {
                                        const value = selection?.label;
                                        updateProjectRole(selection?.label, index);
                                        setValue(name, value, { shouldValidate: true });
                                        setIsDirty(true);
                                    }}
                                />
                            )}
                        />
                    </td>
                </tr>
            ))}
        </tbody>
    }

    return (
        <HvDialog
            className={classes.dialogPopUp}
            open={props?.openProjectMemberWindow}
            onClose={closeProjectMemberDialog}
        >
            <HvDialogTitle
                id="member-dialog-title"
                className={classes.dialogTitle}
                customIcon={<img src={ICONS.MEMBERS}></img>}
            >
                {t("ProjectMemberLabel")}
            </HvDialogTitle>
            <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
                <HvDialogContent className={classes.contentScrollStyle}>
                    <div className={classes.searchAdd}>
                        <HvInput
                            id="search"
                            type="search"
                            placeholder="Search"
                            value={searchProjectMember}
                            inputRef={inputRef}
                            onChange={searchValueMemberChange}
                            suggestionListCallback={(val) => handleSearchAutoSuggestion(val)}
                            className={`${appStyles.inputDefaultStyle} ${classes.searchButton}`}
                        />
                        <HvSuggestions
                            className={classes.suggestInputValue}
                            anchorEl={inputRef?.current?.parentElement}
                            expanded={searchExpanded && !searchFlag}
                            onSuggestionSelected={(e, val) => handleSelectedSearchValue(val)}
                            onClose={() => setSearchExpanded(false)}
                            suggestionValues={filteredMemberList}
                        />
                    </div>
                    <HvButton
                        category="ghost"
                        onClick={() => onAddMemberClick()}
                        startIcon={<Add />}
                        className={searchFlag ? classes.searchAddButton : classes.addButton}
                        id="add-member"
                    >
                        {t("AddMember")}
                    </HvButton>
                    {props?.isLoading ?
                        <HvLoading className={classes.loader} />
                        :
                        <table>
                            <thead >
                                <tr>
                                    <th >
                                        <div className={openAddMember ? classes.columnAddLabel : searchFlag ? classes.columnSearchLabel : classes.columnLabel}>
                                            <HvTypography
                                                className={classes.columnTextFont}
                                            >
                                                {t("Member")}
                                            </HvTypography>
                                        </div>
                                    </th>
                                    <th>
                                        <div className={openAddMember ? classes.columnAddLabel2 : searchFlag ? classes.columnSearchLabel2 : classes.columnLabel2}>
                                            <HvTypography
                                                className={classes.columnTextFont}
                                            >
                                                {t("RoleDescription")}
                                            </HvTypography>
                                            <HvTooltip title={<HvTypography>{t("ProjectMemberDescription")}</HvTypography>}>
                                                <img alt="user-info" src={ICONS.INFO} className={searchFlag ? classes.projectRoleInfo : classes.roleDescInfo}></img>
                                            </HvTooltip>
                                        </div>
                                    </th>
                                    <th>
                                        <div className={openAddMember ? classes.columnAddLabel3 : searchFlag ? classes.columnSearchLabel3 : classes.columnLabel3}>
                                            <HvTypography
                                                className={classes.columnTextFont}
                                            >
                                                {t("ProjectRole")}
                                            </HvTypography>
                                            <HvTooltip title={<HvTypography>{getToolTipContent(PROJECT_ROLE_DESCRIPTION)}</HvTypography>}>
                                                <img alt="user-info" src={ICONS.INFO} className={searchFlag ? classes.projectRoleInfo : classes.roleDescInfo}></img>
                                            </HvTooltip>
                                        </div>
                                    </th>
                                </tr>
                            </thead>
                            {openAddMember && getSearchAddMemberBox()}
                            {searchFlag ? getSearchedMember() :
                                <tbody>
                                    {newMemberListArray && newMemberListArray?.map((role, index) => (
                                        <tr key={role?.user_id}>
                                            <td className={classes.profilePic}>
                                                <span>
                                                    <ProfilePic value={getProfilePic(role?.user_id, role?.app_user?.given_name, role?.app_user?.family_name)}></ProfilePic>
                                                </span>
                                                <HvTypography className={openAddMember ? classes.userAddNameDetails
                                                    : searchFlag ? classes.userSearchNameDetails : classes.userNameDetails}>{getUserName(role?.app_user?.given_name, role?.app_user?.family_name)}</HvTypography>
                                            </td>
                                            <td>
                                                <HvInput
                                                    key={index}
                                                    className={openAddMember ? classes.projectAddRoleDescription : searchFlag ? classes.projectSearchRoleDescription : classes.projectRoleDescription}
                                                    value={role?.role_desc}
                                                    onBlur={(evt) => {
                                                        const value = evt.target.value
                                                        updateProjectRoleDes(value, index)
                                                    }}
                                                    onChange={(event) => {
                                                        const value = event.target.value
                                                        updateProjectRoleDes(value, index)
                                                        setIsDirty(true);
                                                    }}
                                                />
                                            </td>
                                            <td>
                                                <Controller
                                                    name={`projectRole${index}`}
                                                    control={control}
                                                    render={({ field: { name } }) => (
                                                        <HvDropdown
                                                            className={openAddMember ? classes.projectAddRoleName : searchFlag ? classes.projectSearchRoleName : classes.projectRoleName}
                                                            name={name}
                                                            status={parseStatus(name)}
                                                            statusMessage={parseStatusMessage(name)}
                                                            values={projectDropdownValues.map(item =>
                                                            ({
                                                                label: item.label,
                                                                value: item.value,
                                                                selected: item.value === role?.project_role
                                                            })
                                                            )}
                                                            onChange={(selection) => {
                                                                const value = selection?.label;
                                                                updateProjectRole(selection?.label, index);
                                                                setValue(name, value, { shouldValidate: true });
                                                                setIsDirty(true);
                                                            }}
                                                        />
                                                    )}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>}
                        </table>
                    }
                </HvDialogContent>
                <HvDialogActions className={classes.actionStyle}>
                    <div>
                        <HvButton
                            id="cancel"
                            category="ghost"
                            onClick={closeProjectMemberDialog}
                        >
                            {t("Cancel")}
                        </HvButton>
                        <HvButton
                            id="submit"
                            onClick={onSubmit}
                            category="primary"
                            type="submit"
                        >
                            {t("Done")}
                        </HvButton>
                    </div>
                </HvDialogActions>
            </form>
            {openConfirmationwindow && (
                <ConfirmationDialogView
                    onConfirmation={props?.closeMemberDialog}
                    confirmationMsg={openConfirmationwindow}
                    setConfirmationMsg={setOpenConfirmationWindow}
                />
            )}
        </HvDialog >
    )
}

export default ProjectMemberDialog;
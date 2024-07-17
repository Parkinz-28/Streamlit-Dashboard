import React from "react";
import {
    HvDialog,
    HvDialogTitle,
    HvDialogContent,
    HvTypography,
    HvInput,
    HvDialogActions,
    HvButton,
    HvTooltip,
    HvSuggestions,
    HvDropdown,
    HvLoading,
} from "@hitachivantara/uikit-react-core";
import { ICONS } from "@assets/icons/icons";
import { Add } from "@hitachivantara/uikit-react-icons";
import useStyles from "./styles";
import { useTranslation } from "react-i18next";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { OWNER_DESCRIPTION, EDITOR_DESCRIPTION, VIEWER_RESTRICTION } from "@core/constants";
import useProjectMemberDialog from "./useProjectMemberDialog";
import ProfilePic from "@components/profilePic/ProfilePic";
import { Controller } from "react-hook-form";
import PropTypes from "prop-types";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import { projectStatus } from "@core/enums";

const ProjectMemberDialog = (props) => {
    const {
        openAddMember,
        onAddMemberClick,
        closeProjectMemberDialog,
        searchAllMember,
        searchValueChange,
        filteredResult,
        handleAutoSuggestion,
        inputRef,
        showExpanded,
        getMembersSuggestions,
        handleSelectedValue,
        setExpanded,
        expanded,
        handleSubmit,
        onSubmit,
        control,
        setValue,
        parseStatus,
        parseStatusMessage,
        setIsDirty,
        searchExpanded,
        searchProjectMember,
        searchValueMemberChange,
        filteredMemberList,
        handleSelectedSearchValue,
        setSearchExpanded,
        searchFlag,
        filteredMemberUserRole,
        handleSearchAutoSuggestion,
        openConfirmationWindow,
        setOpenConfirmationWindow,
        updateProjectRole,
        updateProjectRoleDes,
        memberRoleDetails,
        getAccess,
    } = useProjectMemberDialog(props);

    const classes = useStyles();
    const appStyles = defaultAppStyles();
    const { t } = useTranslation();

    let userNameStyle = classes.userNameDetails;
    let roleDescriptionStyle = classes.projectRoleDescription;
    let projectRoleStyle = classes.projectRoleName;
    let memberLabelStyle = classes.columnLabel
    let roleDescriptionLabelStyle = classes.columnLabel2
    let projectRoleLabelStyle = classes.columnLabel3

    if (openAddMember) {
        userNameStyle = classes.userAddNameDetails
        roleDescriptionStyle = classes.projectAddRoleDescription
        projectRoleStyle = classes.projectAddRoleName
        memberLabelStyle = classes.columnAddLabel
        roleDescriptionLabelStyle = classes.columnAddLabel2
        projectRoleLabelStyle = classes.columnAddLabel3
    }
    else if (searchFlag) {
        userNameStyle = classes.userSearchNameDetails
        roleDescriptionStyle = classes.projectSearchRoleDescription
        projectRoleStyle = classes.projectSearchRoleName
        memberLabelStyle = classes.columnSearchLabel
        roleDescriptionLabelStyle = classes.columnSearchLabel2
        projectRoleLabelStyle = classes.columnSearchLabel3
    }

    let searchAddButtonStyle;
    let projectRoleInfoStyle;
    if (searchFlag) {
        searchAddButtonStyle = classes.searchAddButton
        projectRoleInfoStyle = classes.projectRoleInfo
    } else {
        searchAddButtonStyle = classes.addButton
        projectRoleInfoStyle = classes.roleDescInfo
    }

    const isProjectArchived = props?.archived === projectStatus?.Archived.toUpperCase()

    const getToolTipContent = () => {
        return (
            <div className={classes.popperStyle}>
                <HvTypography className={classes.tooltipListStyle}>
                    <ui>
                        <li>{OWNER_DESCRIPTION}</li>
                        <li>{EDITOR_DESCRIPTION}</li>
                        <li>{VIEWER_RESTRICTION}</li>
                    </ui>
                </HvTypography>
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
        { label: t("Owner"), value: t("Owner") },
        { label: t("Editor"), value: t("Editor") },
        { label: t("VIEWER"), value: t("VIEWER") },    
    ];

    console.log(memberRoleDetails,"memberRoldeDetails")
    const getDropdownValues = (role) => {
        return projectDropdownValues.map(item =>
        ({
            label: item.label,
            value: item.value,
            selected: item.value === role?.project_role
        })
        )
    }

    const newFilteredResult = filteredResult?.map((user) => ({
        ...user,
        label: <div className={classes.userNameProfileSearch}>
                 <span className={classes.profilePicSearch}>
                    <ProfilePic value={getProfilePic(user?.id, user?.givenName, user?.surname)}>
                    </ProfilePic>
                 </span>
                 <HvTypography className={classes.userNameDetailsSearch}>{user?.displayName}</HvTypography>
                </div>
    }))

    const getSearchAddMemberBox = () => {
        return <div className={classes.searchAddMemberInput}>
            <HvInput
                id="search"
                type="search"
                placeholder={t("InviteGridStarUser")}
                value={searchAllMember}
                inputRef={inputRef}
                onChange={searchValueChange}
                onClick={(e, val) => { getMembersSuggestions(val) }}
                suggestionListCallback={(val) => handleAutoSuggestion(val)}
                className={`${appStyles.inputDefaultStyle} ${classes.searchAddMemberButton}`}
            ></HvInput>
            <HvSuggestions
                className={classes.suggestInput}
                anchorEl={inputRef?.current?.parentElement}
                expanded={expanded && showExpanded && filteredResult?.length > 0}
                onSuggestionSelected={(e, val) => handleSelectedValue(val)}
                onClose={() => setExpanded(false)}
                suggestionValues={newFilteredResult?.slice(0, 10)}
            />
            <HvTooltip title={
                <div className={classes.accessMessage}>
                    <HvTypography >{t("AccessMessage")}</HvTypography>
                    <div className={classes.accessMessageRequest}>
                        <HvTypography className={classes.getAccessLabel}>{t("AskAccess")}</HvTypography>
                        <HvTypography className={classes.linkLabel} onClick={getAccess}>{t("RequestAccessToGridStar")}</HvTypography></div></div>}>
                <img alt="user-info" src={ICONS.INFO} className={classes.infoIcon}></img>
            </HvTooltip>
            <HvTypography className={classes.infoText}>{t("FindUser")}</HvTypography>
        </div>
    }

    const renderRoleDesInput = (role, index) => {
        return <td>
            <Controller
                name={"roleDescription" + [index]}
                control={control}
                render={({ field: { name } }) => (
                    <HvTooltip title={<HvTypography>{role?.role_desc}</HvTypography>}>
                    <HvInput
                        key={role?.user_id}
                        className={`${appStyles.inputDefaultStyle} ${roleDescriptionStyle}`}
                        name={name}
                        readOnly={isProjectArchived}
                        status={parseStatus(name)}
                        statusMessage={parseStatusMessage(name)}
                        value={role?.role_desc}
                        onChange={(event) => {
                            const value = event.target.value
                            updateProjectRoleDes(value, index)
                            setValue("roleDescription" + [index], value, { shouldValidate: true });
                            setIsDirty(true);
                        }}
                    />
                    </HvTooltip>
                )}
            />
        </td>
    }

    const renderRoleDropdown = (role, index) => {
        return <div><td>
            <Controller
                name={"projectRole" + [index]}
                control={control}
                render={({ field: { name } }) => (
                    <HvDropdown
                        name={name}
                        status={parseStatus(name)}
                        statusMessage={parseStatusMessage(name)}
                        readOnly={isProjectArchived}
                        className={`${appStyles.inputDefaultStyle} ${projectRoleStyle}`}
                        values={getDropdownValues(role)}
                        onChange={(selection) => {
                            const value = selection?.label;
                            updateProjectRole(selection?.label, index);
                            setValue("projectRole" + [index], value, { shouldValidate: true });
                            setIsDirty(true);
                        }}
                    />
                )}
            />
        </td>
        </div>
    }

    const getSearchedMember = () => {
        return <tbody>
            {memberRoleDetails?.filter(role => role?.user_id === filteredMemberUserRole?.user_id)?.map((role, index) => (
                <tr key={role?.user_id}>
                    <td className={classes.userNameProfile}>
                        <span className={classes.profilePic}>
                            <ProfilePic value={getProfilePic(role?.user_id, role?.app_user?.given_name, role?.app_user?.family_name)} size={"48x48"}></ProfilePic>
                        </span>
                        <HvTypography className={userNameStyle}>{getUserName(role?.app_user?.given_name, role?.app_user?.family_name)}</HvTypography>
                    </td>
                    {renderRoleDesInput(role, index)}
                    {renderRoleDropdown(role, index)}
                </tr>
            ))}
        </tbody>
    }

    const getAllAddedMember = () => {
        return <tbody>
            {memberRoleDetails ? memberRoleDetails?.map((role, index) => (
                <tr key={role?.user_id}>
                    <td className={classes.userNameProfile}>
                        <span className={classes.profilePic}>
                            <ProfilePic value={getProfilePic(role?.user_id, role?.app_user?.given_name, role?.app_user?.family_name)} size={"24x24"}></ProfilePic>
                        </span>
                        <HvTypography className={userNameStyle}>{getUserName(role?.app_user?.given_name, role?.app_user?.family_name)}</HvTypography>
                    </td>
                    {renderRoleDesInput(role, index)}
                    {renderRoleDropdown(role, index)}
                </tr>
            )) : ""}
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
                customIcon={<img alt="user-info" src={ICONS.MEMBERS}></img>}
            >
                {t("ProjectMemberLabel")}
            </HvDialogTitle>
            <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
                <HvDialogContent className={classes.contentScrollStyle}>
                    <div className={classes.searchAdd}>
                        <HvInput
                            id="search"
                            type="search"
                            placeholder={t("Search")}
                            value={searchProjectMember}
                            inputRef={inputRef}
                            onChange={searchValueMemberChange}
                            suggestionListCallback={(val) => handleSearchAutoSuggestion(val)}
                            className={`${appStyles.inputDefaultStyle} ${classes.searchButton}`}
                        />
                        <HvSuggestions
                            className={classes.suggestInputValue}
                            anchorEl={inputRef?.current?.parentElement}
                            expanded={searchExpanded && !searchFlag && filteredMemberList?.length > 0}
                            onSuggestionSelected={(e, val) => handleSelectedSearchValue(val)}
                            onClose={() => setSearchExpanded(false)}
                            suggestionValues={filteredMemberList}
                        />
                    </div>
                    <HvButton
                        category="ghost"
                        onClick={() => onAddMemberClick()}
                        startIcon={<Add />}
                        className={searchAddButtonStyle}
                        id="add-member"
                        disabled={openAddMember || isProjectArchived}
                    >
                        {t("AddMember")}
                    </HvButton>
                    {props?.isLoading ?
                        <HvLoading className={classes.loader} />
                        :
                        <div>
                            <table className={classes.table}>
                                <thead >
                                    <tr>
                                        <th className={classes.columnHeader}>
                                            <div className={memberLabelStyle}>
                                                <HvTypography
                                                    className={classes.columnTextFont}
                                                >
                                                    {t("Member")}
                                                </HvTypography>
                                            </div>
                                        </th>
                                        <th className={classes.columnHeader}>
                                            <div className={roleDescriptionLabelStyle}>
                                                <HvTypography
                                                    className={classes.columnTextFont}
                                                >
                                                    {t("RoleDescription")}
                                                </HvTypography>
                                                <HvTooltip title={<div className={classes.popperDescStyle}><HvTypography>{t("ProjectMemberDescription")}</HvTypography></div>}>
                                                    <img alt="user-info" src={ICONS.INFO} className={projectRoleInfoStyle}></img>
                                                </HvTooltip>
                                            </div>
                                        </th>
                                        <th className={classes.columnHeader}>
                                            <div className={projectRoleLabelStyle}>
                                                <HvTypography
                                                    className={classes.columnTextFont}
                                                >
                                                    {t("ProjectRole")}
                                                </HvTypography>
                                                <HvTooltip title={<HvTypography>{getToolTipContent()}</HvTypography>}>
                                                    <img alt="user-info" src={ICONS.INFO} className={projectRoleInfoStyle}></img>
                                                </HvTooltip>
                                            </div>
                                        </th>
                                    </tr>
                                </thead>
                                {openAddMember && getSearchAddMemberBox()}
                                {searchFlag ? getSearchedMember() : getAllAddedMember()}
                            </table>
                        </div>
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
                            id="submit-btn"
                            type="submit"
                            category="primary"
                        >
                            {t("Done")}
                        </HvButton>
                    </div>
                </HvDialogActions>
            </form>
            {openConfirmationWindow && (
                <ConfirmationDialogView
                    onConfirmation={props?.closeMemberDialog}
                    confirmationMsg={openConfirmationWindow}
                    setConfirmationMsg={setOpenConfirmationWindow}
                />
            )}
        </HvDialog >
    )
}

ProjectMemberDialog.propTypes = {
    closeMemberDialog: PropTypes.bool,
    openProjectMemberWindow: PropTypes.bool,
    isLoading: PropTypes.bool
};

export default ProjectMemberDialog;
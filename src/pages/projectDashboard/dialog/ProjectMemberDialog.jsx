import React from "react";
import { useTranslation } from "react-i18next";
import { Controller } from "react-hook-form";
import PropTypes from "prop-types";
import {
    HvDialog,
    HvPanel,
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
import { projectStatus } from "@core/enums";
import { Add, CloseXS, Fail } from "@hitachivantara/uikit-react-icons";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { OWNER_DESCRIPTION, EDITOR_DESCRIPTION, VIEWER_RESTRICTION, PROJECTROLEDROPDOWN, ROLEDESCRIPTIONVALUE, RESTRICTED, OWNER, VIEWER } from "@core/constants";
import ProfilePic from "@components/profilePic/ProfilePic";
import useStyles from "./styles";
import useProjectMemberDialog from "./useProjectMemberDialog";
import { HvInputLabelWrapper } from "@core/controls/Wrappers";
import { AccessData } from "@core/controlAccessIds";
import useControlPermissionService from "@core/controls/useControlPermissionService";


const ProjectMemberDialog = (props) => {
    const {
        control,
        inputRef,
        onError,
        onSubmit,
        setValue,
        parseStatus,
        handleSubmit,
        parseStatusMessage,
        //Importing states & variables
        expanded,
        isLoading,
        setExpanded,
        errorMessage,
        searchBoxText,
        openAddMember,
        filteredResult,
        searchAllMember,
        memberDialogCss,
        memberRoleDetails,
        isProjectOwner,
        isAddToJoinButtonShow,
        isAddToJoinReqPending,
        isArchivedProject,
        searchedMemberRoleDetails,
        unapprovedMemberList,
        //Importing Functions
        getAccess,
        onAddMemberClick,
        searchValueChange,
        updateProjectRole,
        handleSelectedValue,
        onRemoveMemberClick,
        updateProjectRoleDes,
        handleAutoSuggestion,
        getMembersSuggestions,
        searchValueMemberChange,
        closeProjectMemberDialog,
        openJoinProjectDialogHandler,
        approvedRejectRequestHandler,
        unapproveProjectRoleChangeHandler,
        unapprovedRoleDescriptionChangeHandler
    } = useProjectMemberDialog(props);

    const classes = useStyles();
    const appStyles = defaultAppStyles();
    const { t } = useTranslation();
    const { userRolePermissions, getControlPermissionWithoutContextOutdated } = useControlPermissionService();
    const hasAccessPermissionAddMember = getControlPermissionWithoutContextOutdated(AccessData.addMember.accessId);
    const hasAccessPermissionMemberRoleDesc = getControlPermissionWithoutContextOutdated(AccessData.memberRoleDescription.accessId);
    const hasAccessPermissionMemberRole = getControlPermissionWithoutContextOutdated(AccessData.memberRole.accessId);
    const hasAccessPermissionRevokeMember = getControlPermissionWithoutContextOutdated(AccessData.revokeMember.accessId);
    const { isViewer } = userRolePermissions;

    const getToolTipContent = () => {
        return (
            <div className={classes.popperStyle}>
                <HvTypography>
                    <ul className={classes.tooltipListStyle}>
                        <li>{OWNER_DESCRIPTION}</li>
                        <li>{EDITOR_DESCRIPTION}</li>
                        <li>{VIEWER_RESTRICTION}</li>
                    </ul>
                </HvTypography>
            </div>
        );
    };

    const getProfilePic = (user_id, given_name, family_name) => {
        const userInfo = { user_id, given_name, family_name }
        return userInfo
    }

    const defaultDropdownValues = [
        { label: t("Owner"), value: t("Owner") },
        { label: t("Editor"), value: t("Editor") },
        { label: t("Viewer"), value: t("Viewer") },
    ];

    const getRestrictedDropdown = (role) => {
        return role?.project_role === OWNER ?
            [
                { label: t("Owner"), value: t("Owner") },
                { label: t("Viewer"), value: t("Viewer") },
            ] :
            [
                { label: t("Editor"), value: t("Editor") },
                { label: t("Viewer"), value: t("Viewer") },
            ];
    };

    const getDropdownValues = (role, isUserRoleRestricted) => {
        const isOwnerRole = getRestrictedDropdown(role);
        const showRoleList = isUserRoleRestricted ? isOwnerRole : defaultDropdownValues;
        return showRoleList.map(item => ({
            label: item.label,
            value: item.value,
            selected: item.value === role?.project_role
        }));
    };

    const newFilteredResult = filteredResult?.map((user) => ({
        ...user,
        label: <div className={classes.userNameProfileSearch}>
            <span className={classes.profilePicSearch}>
                <ProfilePic value={getProfilePic(user?.id, user?.givenName, user?.surname)} size={"48x48"}>
                </ProfilePic>
            </span>
            <HvTypography className={classes.userNameDetailsSearch}>{user?.displayName}</HvTypography>
        </div>
    }))

    const getSearchAddMemberBox = () => {
        return <div className={memberDialogCss.searchAddMember}>
            <HvInput
                id="search-member"
                type="search"
                placeholder={t("InviteGridStarUser")}
                value={searchAllMember}
                inputRef={inputRef}
                onChange={(e, value) => searchValueChange(e, value)}
                onClick={(event) => { getMembersSuggestions(event) }}
                suggestionListCallback={(val) => handleAutoSuggestion(val)}
                className={`${appStyles.inputDefaultStyle} ${classes.searchAddMember}`}
            ></HvInput>
            <HvSuggestions
                className={classes.suggestInput}
                anchorEl={inputRef?.current?.parentElement}
                expanded={expanded && newFilteredResult?.length > 0}
                onSuggestionSelected={(e, val) => handleSelectedValue(val)}
                onClose={() => setExpanded(false)}
                suggestionValues={newFilteredResult}
            />
            <HvTooltip title={
                <div className={classes.accessMessage}>
                    <HvTypography >{t("AccessMessage")}</HvTypography>
                    <div className={classes.accessMessageRequest}>
                        <HvTypography className={classes.getAccessLabel}>{t("AskAccess")}</HvTypography>
                        <HvTypography className={classes.linkLabel} onClick={getAccess}>{t("RequestAccessToGridStar")}</HvTypography></div></div>}>
                <img alt="user-info" src={ICONS.INFO}></img>
            </HvTooltip>
            <HvTypography className={classes.infoText}>{t("FindUser")}</HvTypography>
        </div>
    }

    const renderRoleDescInputValues = (role, name, index, labelContent) => {
        const isUserRoleRestricted = role?.savyintRoles?.includes(RESTRICTED);
        return (
            <HvInput
                id= "member-role-description"
                key={role?.user_id}
                className={`${appStyles.inputDefaultStyle} ${memberDialogCss.userDescription}`}
                name={name}
                status={parseStatus(name)}
                statusMessage={parseStatusMessage(name)}
                value={role?.role_desc}
                disabled={(isUserRoleRestricted && role?.project_role === VIEWER) || !hasAccessPermissionMemberRoleDesc}
                labelContent={labelContent}
                onChange={(event) => {
                    const value = event.target.value;
                    updateProjectRoleDes(value, role?.user_id);
                    setValue(name, value, { shouldValidate: true });
                }}
            />)
    };

    const renderRoleDesInput = (role, index) => {
        const labelContent = (
            <div className={classes.field_inputValues_readOnly_wrap}>
                <HvTooltip title={(role?.role_desc !== "" && role?.role_desc?.length > 20) ? (<HvTypography>{role?.role_desc}</HvTypography>) : ""}>
                    <HvTypography id={"roleDescription_value"} className={memberDialogCss.inputValuesReadOnly}>
                        {role?.role_desc}
                    </HvTypography>
                </HvTooltip>
            </div>
        );

            return (
                <Controller
                    name={ROLEDESCRIPTIONVALUE + [role?.user_id]}
                    control={control}
                    render={({ field: { name } }) => (
                        <HvTooltip title={(role?.role_desc !== "" && role?.role_desc?.length > 30) ? (<HvTypography>{role?.role_desc}</HvTypography>) : ""}>
                            {renderRoleDescInputValues(role, name, index, labelContent)}
                        </HvTooltip>
                    )}
                />
            );
        }  

    const renderRoleDropdown = (role, index) => {
        const roleLabel = (
            <div className={classes.field_dropdownValues_readOnly_wrap}>
                <HvTypography id={"projectRole_value"} className={memberDialogCss.dropdownReadonly}>
                    {role?.project_role}
                </HvTypography>
            </div>
        );

        const isUserRoleRestricted = role?.savyintRoles?.includes(RESTRICTED);
        return (
            <Controller
                name={PROJECTROLEDROPDOWN + [role?.user_id]}
                control={control}
                render={({ field: { name } }) => (
                    <HvDropdown
                        id="member-role"
                        name={name}
                        status={parseStatus(name)}
                        statusMessage={parseStatusMessage(name)}
                        className={`${appStyles.inputDefaultStyle} ${memberDialogCss.userRole}`}
                        values={getDropdownValues(role, isUserRoleRestricted)}
                        labelContent={roleLabel}
                        singleSelectionToggle={false}
                        disabled={(isUserRoleRestricted && role?.project_role === VIEWER) || !hasAccessPermissionMemberRole}
                        onChange={(selection) => {
                            const value = selection?.label;
                            updateProjectRole(value, role?.user_id);
                            setValue(PROJECTROLEDROPDOWN + [role?.user_id], value, { shouldValidate: true });
                        }}
                    />
                )}
            />
        );
    };

    const renderRoleRevoke = (role) => {
      return (
        <div>
          {hasAccessPermissionRevokeMember && (
            <HvButton
              category="ghost"
              icon
              onClick={() => onRemoveMemberClick(role)}
              className={classes.revokeButton}
              id="revoke-member"
            >
              <CloseXS iconSize="S"></CloseXS>
            </HvButton>
          )}
        </div>
      );
    };

    const renderNoResults = (icon, text, noResultFoundIcon) =>
    (
        <div className={classes.noUserAvailable}>
            <div>
                <img alt="user-member" src={icon} className={noResultFoundIcon}></img> 
                <HvTypography className={classes.noResultFoundText}>{text.toUpperCase()}</HvTypography>
            </div>
        </div>
    );

    const renderMember = (role, index) =>
    (
        <div className={memberDialogCss.inputContainer} key={role?.user_id}>
            <div className={memberDialogCss.userProfile}>
                <span id={"profilePic"} className={memberDialogCss.userProfilePic}>
                    <ProfilePic value={getProfilePic(role?.user_id, role?.app_user?.given_name, role?.app_user?.family_name)} size={"48x48"}></ProfilePic>
                </span>
                {role?.savyintRoles?.includes(RESTRICTED) ?
                    <HvTypography id={"username"} className={memberDialogCss.userProfileName}>
                        {role?.app_user?.user_name}
                        <HvTypography className={classes.restrictedUser}>{t("RestrictedUser")}</HvTypography>
                    </HvTypography> :
                    <HvTypography id={"username"} className={memberDialogCss.userProfileName}>{role?.app_user?.user_name}</HvTypography>
                }
            </div>
            {renderRoleDesInput(role, index)}
            {renderRoleDropdown(role, index)}
            { renderRoleRevoke(role) }
        </div>
    );

    const getAllAddedMember = () => {
        if (searchBoxText?.length && (!searchedMemberRoleDetails || searchedMemberRoleDetails?.length === 0)) {
            return renderNoResults(ICONS.USERMEMBER, t("NoResultsFound"), classes.userIcon);
        }
        else if (!searchBoxText?.length && (!memberRoleDetails || memberRoleDetails?.length === 0)) {
            return renderNoResults(ICONS.USERS, t("NoUsers"), classes.noUserIcon);
        }
        else if (searchedMemberRoleDetails?.length) {
            return searchedMemberRoleDetails?.map((role, index) => renderMember(role, index));
        }
        return memberRoleDetails?.map((role, index) => renderMember(role, index));
    };

    const renderHeaderElements = () => {
        return (
            <div className={memberDialogCss.buttonContainer}>
                <div className={classes.searchAdd}>
                    <HvInput
                        id="search-existing-member"
                        type="search"
                        value={searchBoxText}
                        placeholder={t("Search")}
                        inputRef={inputRef}
                        onChange={(e, value) => searchValueMemberChange(value)}
                        className={`${appStyles.inputDefaultStyle} ${classes.searchButton}`}
                    />
                </div>
                  { hasAccessPermissionAddMember && <HvButton
                        category="ghost"
                        id="add-member"
                        onClick={() => onAddMemberClick()}
                        startIcon={<Add />}
                        className={classes.addButton}
                        disabled={openAddMember}
                    >
                        {t("AddMember")}
                    </HvButton>}
            </div>
        )
    };

    const renderRequestToJoin = () => {
        return (
            !isLoading && isAddToJoinButtonShow && (<div className={classes.addToProjectButtonWrapper}>
                <HvButton
                    category="ghost"
                    className={classes.addToProjectButton}
                    disabled={!isAddToJoinReqPending}
                    onClick={openJoinProjectDialogHandler}
                    id = "request-to-join-project"
                >
                    {t("RequestToJoin")}
                </HvButton>
            </div>)
        )
    };

    const renderRoleDesInputPendingApproval = (role, index) => {
        const isUserRoleRestricted = role?.savyintRoles?.includes(RESTRICTED);
        return (
            <Controller
                name={ROLEDESCRIPTIONVALUE + [role?.user_id]}
                control={control}
                render={({ field: { name } }) => (
                    <HvTooltip title={(role?.role_desc !== "" && role?.role_desc?.length > 30) ? (<HvTypography>{role?.role_desc}</HvTypography>) : ""}>
                        <HvInputLabelWrapper {...AccessData.memberRoleDescription}
                            id={"roleDescription_value"}
                            key={role?.user_id}
                            className={`${appStyles.inputDefaultStyle} ${memberDialogCss.userDescriptionUapp}`}
                            name={name}
                            status={parseStatus(name)}
                            statusMessage={parseStatusMessage(name)}
                            value={role?.role_desc}
                            disabled={isUserRoleRestricted && role?.project_role === VIEWER}
                            onChange={(event) => {
                                const value = event.target.value;
                                unapprovedRoleDescriptionChangeHandler(value, index);
                                setValue(name, value, { shouldValidate: true });
                            }}
                        />
                    </HvTooltip>
                )}
            />
        );
    };

    const renderRoleDropdownPendingApproval = (role, index) => {
        const isUserRoleRestricted = role?.savyintRoles?.includes(RESTRICTED);
        return (
            <Controller
                name={PROJECTROLEDROPDOWN + [role?.user_id]}
                control={control}
                render={({ field: { name } }) => (
                    <HvDropdown
                        id={"projectRole_value"}
                        name={name}
                        status={parseStatus(name)}
                        statusMessage={parseStatusMessage(name)}
                        className={`${appStyles.inputDefaultStyle} ${memberDialogCss.userRoleUapp}`}
                        values={getDropdownValues(role, isUserRoleRestricted)}
                        singleSelectionToggle={false}
                        disabled={isUserRoleRestricted && role?.project_role === VIEWER}
                        onChange={(selection) => {
                            const value = selection?.label;
                            unapproveProjectRoleChangeHandler(value, index);
                        }}
                    />
                )}
            />
        );
    };

    const renderApproveRejectRequest = () => {
        return unapprovedMemberList?.map((role, index) => {
            return (
                <div className={memberDialogCss.unApproveContainer} key={role?.user_id}>
                    <div className={memberDialogCss.inputContainerUapp}>
                        <div className={memberDialogCss.userProfileUapp}>
                            <span id={"profilePic"} className={memberDialogCss.userProfilePic}>
                                <ProfilePic value={getProfilePic(role?.user_id, role?.app_user?.given_name, role?.app_user?.family_name)} size={"48x48"}></ProfilePic>
                            </span>
                            {!role?.savyintRoles?.includes(RESTRICTED) ?
                                <HvTypography id={"username"} className={memberDialogCss.userProfileName}>{role?.app_user?.user_name}</HvTypography>
                                : <HvTypography id={"username"} className={memberDialogCss.userProfileName}>
                                    {role?.app_user?.user_name}
                                    <HvTypography className={classes.restrictedUser}>{t("RestrictedUser")}</HvTypography>
                                </HvTypography>}
                        </div>
                        {renderRoleDesInputPendingApproval(role, index)}
                        {renderRoleDropdownPendingApproval(role, index)}
                    </div>
                    <div className={memberDialogCss.buttonContainerUapp}>
                        <HvTypography className={memberDialogCss.userNoteUapp}>{role?.note}</HvTypography>
                        <div className={memberDialogCss.userButtonSection}>
                            <HvButton id={`approve_button_${role?.user_id}`} category="ghost" onClick={() => approvedRejectRequestHandler(role?.user_id, projectStatus?.Approved)} className={memberDialogCss.approveButton} >
                                <img alt="user-info" src={ICONS.TICK_ICON}></img>
                                {t("Approve")}
                            </HvButton>
                            <HvButton id={`reject_button_${role?.user_id}`} category="ghost" onClick={() => approvedRejectRequestHandler(role?.user_id, projectStatus?.Rejected)} className={memberDialogCss.rejectButton} >
                                <img alt="user-info" src={ICONS.CROSS_ICON}></img>
                                {t("Reject")}
                            </HvButton>
                        </div>
                    </div>
                </div>
            );
        });
    };

    return (
        <HvDialog
            className={classes.memberProjectDialogPopUp}
            open={props?.openProjectMemberWindow}
            onClose={closeProjectMemberDialog}
            id= "project-member-popup"
        >
            <HvDialogTitle
                id="member-dialog-title"
                className={classes.dialogTitle}
                customIcon={<img alt="user-info" src={ICONS.MEMBERS}></img>}
            >
                {t("ProjectMemberLabel")}
                {!isArchivedProject ? renderRequestToJoin() : ""}
            </HvDialogTitle>
            <form onSubmit={handleSubmit(onSubmit, onError)} autoComplete="off">
                <HvDialogContent className={classes.contentScrollStyle}>
                    {renderHeaderElements()}
                    {isLoading ?
                        <HvLoading className={classes.loader} /> :
                        <div>
                            <div className={memberDialogCss.inputHeaderContainer}>
                                <div className={`${memberDialogCss.userProfileHeader}`}>
                                    <HvTypography
                                        id={"member"}
                                        className={classes.columnTextFont}
                                    >
                                        {t("Member")}
                                    </HvTypography>
                                </div>
                                <div className={`${memberDialogCss.userRoleDescHeader}`}>
                                    <HvTypography
                                        id={"roleDescription"}
                                        className={classes.columnTextFont}
                                    >
                                        {t("RoleDescription")}
                                    </HvTypography>
                                    <HvTooltip title={<div className={classes.popperInfoStyle}><HvTypography>{t("ProjectMemberDescription")}</HvTypography></div>}>
                                        <img alt="user-info" src={ICONS.INFO} className={classes.roleDescInfo}></img>
                                    </HvTooltip>
                                </div>
                                <div className={`${memberDialogCss.userProjectRoleHeader}`}>
                                    <HvTypography
                                         id={"projectRole"}
                                        className={classes.columnTextFont}
                                    >
                                        {t("ProjectRole")}
                                    </HvTypography>
                                    <HvTooltip title={<HvTypography>{getToolTipContent()}</HvTypography>}>
                                        <img alt="user-info" src={ICONS.INFO} className={classes.roleDescInfo}></img>
                                    </HvTooltip>
                                </div>
                            </div>
                            {openAddMember && getSearchAddMemberBox()}
                            {!isArchivedProject && isProjectOwner && !isViewer && renderApproveRejectRequest()}
                            {getAllAddedMember()}
                        </div>
                    }
                </HvDialogContent>
                {errorMessage && (
                        <HvPanel className={classes.errorStyle}>
                            <Fail className={classes.errorIconStyle} />
                            <HvTypography>{t('MinimumOneOwner')}</HvTypography>
                        </HvPanel>
                    )}
                <div className={classes.actionStyleContainer}>
                    <HvDialogActions className={classes.actionStyle}>
                        <div>
                            <HvButton
                                id="cancel"
                                category="ghost"
                                onClick={closeProjectMemberDialog}
                            >
                                {t("Cancel")}
                            </HvButton>
                            {hasAccessPermissionAddMember && <HvButton
                                id="submit-btn"
                                type="submit"
                                category="primary"
                            >
                                {t("Done")}
                            </HvButton> }
                        </div>
                    </HvDialogActions>
                    {
                        !isLoading && !isAddToJoinReqPending &&
                        (
                            <div className={classes.pendingDisclaimerWrapper}>
                                <img alt="user-info" src={ICONS.INFO} />
                                <HvTypography className={classes.pendingDisclaimerText}>{t("pendingOwnerApproval")}</HvTypography>
                            </div>
                        )
                    }
                </div>
            </form>
        </HvDialog >
    )
}

ProjectMemberDialog.propTypes = {
    openProjectMemberWindow: PropTypes.bool
};

export default ProjectMemberDialog;

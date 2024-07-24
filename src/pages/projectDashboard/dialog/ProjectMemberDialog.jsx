import React from "react";
import { useTranslation } from "react-i18next";
import { Controller } from "react-hook-form";
import PropTypes from "prop-types";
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
import { Add } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import { projectStatus } from "@core/enums";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { OWNER_DESCRIPTION, EDITOR_DESCRIPTION, VIEWER_RESTRICTION } from "@core/constants";
import ProfilePic from "@components/profilePic/ProfilePic";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import useStyles from "./styles";
import useProjectMemberDialog from "./useProjectMemberDialog";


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
        setExpanded,
        openAddMember,
        filteredResult,
        searchAllMember,
        memberDialogCss,
        memberRoleDetails,
        isAddToJoinButtonShow,
        isAddToJoinReqPending,
        openConfirmationWindow,
        setOpenConfirmationWindow,
        //Importing Functions
        getAccess,
        onAddMemberClick,
        searchValueChange,
        updateProjectRole,
        handleSelectedValue,
        updateProjectRoleDes,
        handleAutoSuggestion,
        getMembersSuggestions,
        searchValueMemberChange,
        closeProjectMemberDialog
    } = useProjectMemberDialog(props);

    const classes = useStyles();
    const appStyles = defaultAppStyles();
    const { t } = useTranslation();
    const isAddProjectRequestSent = false;

    const isProjectArchived = props?.archived === projectStatus?.Archived.toUpperCase()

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
        { label: t("Viewer"), value: t("Viewer") },
    ];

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
                <ProfilePic value={getProfilePic(user?.id, user?.givenName, user?.surname)} size={"48x48"}>
                </ProfilePic>
            </span>
            <HvTypography className={classes.userNameDetailsSearch}>{user?.displayName}</HvTypography>
        </div>
    }))

    const getSearchAddMemberBox = () => {
        return <div className={memberDialogCss.searchAddMember}>
            <HvInput
                id="search"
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
                suggestionValues={newFilteredResult?.slice(0, 10)}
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

    const renderRoleDescInputValues = (role, name, index) => {
        return (
            <HvInput
                key={role?.user_id}
                className={`${appStyles.inputDefaultStyle} ${memberDialogCss.userDescription}`}
                name={name}
                readOnly={isProjectArchived}
                status={parseStatus(name)}
                statusMessage={parseStatusMessage(name)}
                value={role?.role_desc}
                onChange={(event) => {
                    const value = event.target.value
                    updateProjectRoleDes(value, index)
                    setValue("roleDescription" + [role?.user_id], value, { shouldValidate: true });
                }}
            />)
    };

    const renderRoleDesInput = (role, index) => {
        return (
            <Controller
                name={"roleDescription" + [role?.user_id]}
                control={control}
                render={({ field: { name } }) => (
                    role?.role_desc?.length > 0 ? (
                        <HvTooltip title={<HvTypography>{role?.role_desc}</HvTypography>}>
                            {renderRoleDescInputValues(role, name, index)}
                        </HvTooltip>
                    ) : renderRoleDescInputValues(role, name, index)
                )}
            />
        );
    };

    const renderRoleDropdown = (role, index) => {
        return (
            <Controller
                name={"projectRole" + [role?.user_id]}
                control={control}
                render={({ field: { name } }) => (
                    <HvDropdown
                        name={name}
                        status={parseStatus(name)}
                        statusMessage={parseStatusMessage(name)}
                        readOnly={isProjectArchived}
                        className={`${appStyles.inputDefaultStyle} ${memberDialogCss.userRole}`}
                        values={getDropdownValues(role)}
                        singleSelectionToggle={false}
                        onChange={(selection) => {
                            const value = selection?.label;
                            updateProjectRole(selection?.label, index);
                            setValue("projectRole" + [role?.user_id], value, { shouldValidate: true });
                        }}
                    />
                )}
            />
        );
    };

    const getAllAddedMember = () => {

        if (!memberRoleDetails || memberRoleDetails?.length <= 0) {
            return (
                <div className={classes.noResultFound}>
                    <img alt="user-member" src={ICONS.USERMEMBER} className={classes.userIcon}></img>
                    <HvTypography className={classes.noResultFoundText}>{t("NoResultsFound").toUpperCase()}</HvTypography>
                </div>
            )
        };

        return memberRoleDetails?.map((role, index) => (
            <div className={memberDialogCss.inputContainer} key={role?.user_id}>
                <div className={memberDialogCss.userProfile}>
                    <span className={memberDialogCss.userProfilePic}>
                        <ProfilePic value={getProfilePic(role?.user_id, role?.app_user?.given_name, role?.app_user?.family_name)} size={"48x48"}></ProfilePic>
                    </span>
                    <HvTypography className={memberDialogCss.userProfileName}>{getUserName(role?.app_user?.given_name, role?.app_user?.family_name)}</HvTypography>
                </div>
                {renderRoleDesInput(role, index)}
                {renderRoleDropdown(role, index)}
            </div>
        ));
    };

    const renderHeaderElements = () => {
        return (
            <div className={memberDialogCss.buttonContainer}>
                <div className={classes.searchAdd}>
                    <HvInput
                        id="search"
                        type="search"
                        placeholder={t("Search")}
                        inputRef={inputRef}
                        onChange={(e, value) => searchValueMemberChange(e, value)}
                        className={`${appStyles.inputDefaultStyle} ${classes.searchButton}`}
                    />
                </div>
                <HvButton
                    category="ghost"
                    id="add-member"
                    onClick={() => onAddMemberClick()}
                    startIcon={<Add />}
                    className={classes.addButton}
                    disabled={openAddMember || isProjectArchived}
                >
                    {t("AddMember")}
                </HvButton>
            </div>
        )
    };

    return (
        <HvDialog
            className={classes.memberProjectDialogPopUp}
            open={props?.openProjectMemberWindow}
            onClose={closeProjectMemberDialog}
        >
            <HvDialogTitle
                id="member-dialog-title"
                className={classes.dialogTitle}
                customIcon={<img alt="user-info" src={ICONS.MEMBERS}></img>}
            >
                {t("ProjectMemberLabel")}
                {!props?.isLoading && isAddToJoinButtonShow && (<div className={classes.addToProjectButtonWrapper}>
                    <HvButton
                        category="ghost"
                        className={classes.addToProjectButton}
                        disabled={!isAddToJoinReqPending}
                        onClick={props?.openJoinProjectDialogHandler}
                    >
                        {t("RequestToJoin")}
                    </HvButton>
                </div>)}
            </HvDialogTitle>
            <form onSubmit={handleSubmit(onSubmit, onError)} autoComplete="off">
                <HvDialogContent className={classes.contentScrollStyle}>
                    {renderHeaderElements()}
                    {props?.isLoading ?
                        <HvLoading className={classes.loader} /> :
                        <div>
                            <div className={memberDialogCss.inputHeaderContainer}>
                                <div className={`${memberDialogCss.userProfileHeader}`}>
                                    <HvTypography
                                        className={classes.columnTextFont}
                                    >
                                        {t("Member")}
                                    </HvTypography>
                                </div>
                                <div className={`${memberDialogCss.userRoleDescHeader}`}>
                                    <HvTypography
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
                            {getAllAddedMember()}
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
                {
                    !isAddToJoinReqPending && 
                    (
                        <div className={classes.pendingDisclaimerWrapper}>
                            <img alt="user-info" src={ICONS.INFO} />
                            <HvTypography className={classes.pendingDisclaimerText}>{t("pendingOwnerApproval")}</HvTypography>
                        </div>
                    )
                }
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
    isLoading: PropTypes.bool,
    archived: PropTypes.string,
    openJoinProjectDialogHandler: PropTypes.func
};

export default ProjectMemberDialog;

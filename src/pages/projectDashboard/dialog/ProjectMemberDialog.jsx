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
import { Add, CloseXS, Fail, Info } from "@hitachivantara/uikit-react-icons";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { OWNER_DESCRIPTION, EDITOR_DESCRIPTION, VIEWER_RESTRICTION, PROJECTROLEDROPDOWN, ROLEDESCRIPTIONVALUE, RESTRICTED, OWNER, VIEWER } from "@core/constants";
import ProfilePic from "@components/profilePic/ProfilePic";
import styles from "./styles";
import useProjectMemberDialog from "./useProjectMemberDialog";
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
        loading,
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

    const classes = styles;
    const appStyles = defaultAppStyles;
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
        { label: t("Projects.Owner"), value: t("Projects.Owner") },
        { label: t("Projects.Editor"), value: t("Projects.Editor") },
        { label: t("Projects.Viewer"), value: t("Projects.Viewer") },
    ];

    const getRestrictedDropdown = (role) => {
        return role?.project_role === OWNER ?
            [
                { label: t("Projects.Owner"), value: t("Projects.Owner") },
                { label: t("Projects.Viewer"), value: t("Projects.Viewer") },
            ] :
            [
                { label: t("Projects.Editor"), value: t("Projects.Editor") },
                { label: t("Projects.Viewer"), value: t("Projects.Viewer") },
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
            <HvTypography className={classes.userNameDetailsSearch}>{user?.givenName + " " + user?.surname}</HvTypography>
        </div>
    }))

    const getSearchAddMemberBox = () => {
        return <div className={memberDialogCss.searchAddMember}>
            <HvInput
                id="search-member"
                type="search"
                placeholder={t("Placeholders.InviteGridStarUser")}
                value={searchAllMember}
                ref={inputRef}
                onChange={(e, value) => searchValueChange(e, value)}
                onClick={(event) => { getMembersSuggestions(event) }}
                suggestionListCallback={(val) => handleAutoSuggestion(val)}
                className={`${appStyles.inputDefaultStyle} ${classes.searchAddMember}`}
            ></HvInput>
            <HvSuggestions
                className={classes.suggestInput}
                anchorEl={inputRef?.current?.parentElement}
                open={expanded && newFilteredResult?.length > 0}
                onSuggestionSelected={(e, val) => handleSelectedValue(val)}
                onClose={() => setExpanded(false)}
                suggestionValues={newFilteredResult}
            />
            <div className={classes.infoContainer}>
            <HvTooltip title={
                <div className={classes.accessMessage}>
                    <HvTypography >{t("Projects.AccessMessage")}</HvTypography>
                    <div className={classes.accessMessageRequest}>
                        <HvTypography className={classes.getAccessLabel}>{t("Projects.AskAccess")}</HvTypography>
                        <HvTypography className={classes.linkLabel} onClick={getAccess}>{t("Projects.RequestAccessToGridStar")}</HvTypography></div></div>}>
                <Info/>
            </HvTooltip>
            <HvTypography >{t("Projects.FindUser")}</HvTypography>
            </div>
        </div>
    }

    const renderRoleDescInputValues = (role, name, labelContent,index) => {
      return (!hasAccessPermissionMemberRoleDesc ?
        (<HvTypography className={memberDialogCss.userDescription}>
          {role?.role_desc}
        </HvTypography>) :
        (
          <HvInput
            id={`member-role-description-${index}`}
            key={role?.user_id}
            className={`${appStyles.inputDefaultStyle} ${memberDialogCss.userDescription}`}
            name={name}
            status={parseStatus(name)}
            statusMessage={parseStatusMessage(name)}
            defaultValue={role?.role_desc?.trim()}
            labelContent={labelContent}
            onChange={(event) => {
              const value = event.target.value || "";
              updateProjectRoleDes(value, role?.user_id);
              setValue(name, value, { shouldValidate: true });
            }}
          />
        ));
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
                            {renderRoleDescInputValues(role, name, labelContent, index)}
                        </HvTooltip>
                    )}
                />
            );
        }  
        
    const renderRoleDropdown = (role, index) => {
        const isUserRoleRestricted = role?.savyintRoles?.length === 1 && role?.savyintRoles?.includes(RESTRICTED);
        return (
            <Controller
                name={PROJECTROLEDROPDOWN + [role?.user_id]}
                control={control}
                render={({ field: { name } }) => (
                  !hasAccessPermissionMemberRole ?
                    getDropdownValues(role).map(item => (item.selected && <HvTypography id={"role-" + item?.label} key={role?.user_id} className={memberDialogCss.userRole}>
                      {item.label}
                    </HvTypography>)) :
                    (
                      <HvDropdown
                        id={`member-role-${index}`}
                        name={name}
                        status={parseStatus(name)}
                        statusMessage={parseStatusMessage(name)}
                        className={`${appStyles.inputDefaultStyle} ${memberDialogCss.userRole}`}
                        values={getDropdownValues(role, isUserRoleRestricted)}
                        disabled={(isUserRoleRestricted && role?.project_role === VIEWER)}
                        labelContent={role?.project_role}
                        singleSelectionToggle={false}
                        onChange={(selection) => {
                          const value = selection?.label;
                          updateProjectRole(value, role?.user_id);
                          setValue(PROJECTROLEDROPDOWN + [role?.user_id], value, { shouldValidate: true });
                        }}
                      />)
                )}
            />
        );
    };

    const renderRoleRevoke = (role) => {
      return (
        <div>
          {hasAccessPermissionRevokeMember && (
            <HvButton
              variant="secondaryGhost"
              icon
              onClick={() => onRemoveMemberClick(role)}
              className={classes.revokeButton}
              id="revoke-member"
            >
              <CloseXS size="S"></CloseXS>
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
                <span id={`profilePic-${index}`} className={memberDialogCss.userProfilePic}>
                    <ProfilePic value={getProfilePic(role?.user_id, role?.app_user?.given_name, role?.app_user?.family_name)} size={"48x48"}></ProfilePic>
                </span>
                {role?.savyintRoles?.length === 1 && role?.savyintRoles?.includes(RESTRICTED) ?
                    <HvTypography id={"username"} className={memberDialogCss.userProfileName}>
                        {role?.app_user?.given_name + " " + role?.app_user?.family_name}
                        <HvTypography className={classes.restrictedUser}>{t("Projects.RestrictedUser")}</HvTypography>
                    </HvTypography> :
                    <HvTypography id={`username-${index}`} className={memberDialogCss.userProfileName}>{role?.app_user?.given_name + " " + role?.app_user?.family_name}</HvTypography>
                }
            </div>
            {renderRoleDesInput(role, index)}
            {renderRoleDropdown(role, index)}
            { renderRoleRevoke(role) }
        </div>
    );

    const getAllAddedMember = () => {
        if (searchBoxText?.length && (!searchedMemberRoleDetails || searchedMemberRoleDetails?.length === 0)) {
            return renderNoResults(ICONS.USERMEMBER, t("Projects.NoResultsFound"), classes.userIcon);
        }
        else if (!searchBoxText?.length && (!memberRoleDetails || memberRoleDetails?.length === 0)) {
            return renderNoResults(ICONS.USERS, t("Projects.NoUsers"), classes.noUserIcon);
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
                        placeholder={t("Placeholders.Search")}
                        ref={inputRef}
                        onChange={(e, value) => searchValueMemberChange(value)}
                        className={`${appStyles.inputDefaultStyle} ${classes.searchButton}`}
                    />
                </div>
                  { hasAccessPermissionAddMember && <HvButton
                        variant="secondarySubtle"
                        id="add-member"
                        onClick={() => onAddMemberClick()}
                        startIcon={<Add />}
                        disabled={openAddMember}
                    >
                        {t("Projects.AddMember")}
                    </HvButton>}
            </div>
        )
    };

    const renderRequestToJoin = () => {
        return (
            !isLoading && isAddToJoinButtonShow && (<div className={classes.addToProjectButtonWrapper}>
                <HvButton
                    variant="secondaryGhost"
                    className={classes.addToProjectButton}
                    disabled={!isAddToJoinReqPending}
                    onClick={openJoinProjectDialogHandler}
                    id = "request-to-join-project"
                >
                    {t("Projects.RequestToJoin")}
                </HvButton>
            </div>)
        )
    };

    const renderRoleDesInputPendingApproval = (role, index) => {
        return (
            <Controller
                name={ROLEDESCRIPTIONVALUE + [role?.user_id]}
                control={control}
                render={({ field: { name } }) => (
                  <HvTooltip title={(role?.role_desc !== "" && role?.role_desc?.length > 30) ? (<HvTypography>{role?.role_desc}</HvTypography>) : ""}>
                    {hasAccessPermissionMemberRoleDesc ?
                      (
                        <HvInput
                          id={"roleDescription_value"}
                          key={role?.user_id}
                          className={`${appStyles.inputDefaultStyle} ${memberDialogCss.userDescriptionUapp}`}
                          name={name}
                          status={parseStatus(name)}
                          statusMessage={parseStatusMessage(name)}
                          value={role?.role_desc}
                          onChange={(event) => {
                            const value = event.target.value || "";
                            unapprovedRoleDescriptionChangeHandler(value, index);
                            setValue(name, value, { shouldValidate: true });
                          }}
                        />
                      ) :
                      (<HvTypography className={memberDialogCss.userDescriptionUapp}>
                        {role?.role_desc}
                      </HvTypography>)
                    }
                  </HvTooltip>
                )}
            />
        );
    };

    const renderRoleDropdownPendingApproval = (role, index) => {
        const isUserRoleRestricted = role?.savyintRoles?.length === 1 && role?.savyintRoles?.includes(RESTRICTED);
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
                            {role?.savyintRoles?.length === 1 && role?.savyintRoles?.includes(RESTRICTED) ?
                              <HvTypography id={"username"} className={memberDialogCss.userProfileName}>
                                {role?.app_user?.given_name + " " + role?.app_user?.family_name}
                                <HvTypography className={classes.restrictedUser}>{t("Projects.RestrictedUser")}</HvTypography>
                              </HvTypography> :
                              <HvTypography id={"username"} className={memberDialogCss.userProfileName}>{role?.app_user?.given_name + " " + role?.app_user?.family_name}</HvTypography>
                            }
                        </div>
                        {renderRoleDesInputPendingApproval(role, index)}
                        {renderRoleDropdownPendingApproval(role, index)}
                    </div>
                    <div className={memberDialogCss.buttonContainerUapp}>
                        <HvTypography className={memberDialogCss.userNoteUapp}>{role?.note}</HvTypography>
                        <div className={memberDialogCss.userButtonSection}>
                            <HvButton id={`approve_button_${role?.user_id}`} variant="secondaryGhost" onClick={() => approvedRejectRequestHandler(role?.user_id, projectStatus?.Approved)} className={memberDialogCss.approveButton} >
                                <img alt="user-info" src={ICONS.TICK_ICON}></img>
                                {t("Buttons.Approve")}
                            </HvButton>
                            <HvButton id={`reject_button_${role?.user_id}`} variant="secondaryGhost" onClick={() => approvedRejectRequestHandler(role?.user_id, projectStatus?.Rejected)} className={memberDialogCss.rejectButton} >
                                <img alt="user-info" src={ICONS.CROSS_ICON}></img>
                                {t("Buttons.Reject")}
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
          customIcon={<img alt="user-info" src={ICONS.PEOPLE_ICON}></img>}
        >
          {t("Projects.ProjectMemberLabel")}
          {!isArchivedProject ? renderRequestToJoin() : ""}
        </HvDialogTitle>
        <form onSubmit={handleSubmit(onSubmit, onError)} autoComplete="off">
          <HvDialogContent className={classes.contentScrollStyle}>
            {renderHeaderElements()}
            {isLoading ? (
              <HvLoading className={classes.loader} />
            ) : (
              <div>
                <div className={memberDialogCss.inputHeaderContainer}>
                  <div className={`${memberDialogCss.userProfileHeader}`}>
                    <HvTypography
                      id={"member"}
                      className={classes.columnTextFont}
                    >
                      {t("Projects.Member")}
                    </HvTypography>
                  </div>
                  <div className={`${memberDialogCss.userRoleDescHeader}`}>
                    <HvTypography
                      id={"roleDescription"}
                      className={classes.columnTextFont}
                    >
                      {t("Projects.RoleDescription")}
                    </HvTypography>
                    <HvTooltip
                      title={
                        <div className={classes.popperInfoStyle}>
                          <HvTypography>
                            {t("Projects.ProjectMemberDescription")}
                          </HvTypography>
                        </div>
                      }
                    >
                      <img
                        alt="user-info"
                        src={ICONS.INFO}
                        className={classes.roleDescInfo}
                      ></img>
                    </HvTooltip>
                  </div>
                  <div className={`${memberDialogCss.userProjectRoleHeader}`}>
                    <HvTypography
                      id={"projectRole"}
                      className={classes.columnTextFont}
                    >
                      {t("Projects.ProjectRole")}
                    </HvTypography>
                    <HvTooltip
                      title={<HvTypography>{getToolTipContent()}</HvTypography>}
                    >
                      <img
                        alt="user-info"
                        src={ICONS.INFO}
                        className={classes.roleDescInfo}
                      ></img>
                    </HvTooltip>
                  </div>
                </div>
                {openAddMember && getSearchAddMemberBox()}
                {!isArchivedProject &&
                  isProjectOwner &&
                  !isViewer &&
                  renderApproveRejectRequest()}
                {getAllAddedMember()}
              </div>
            )}
          </HvDialogContent>
          {errorMessage && (
            <HvPanel className={classes.errorStyle}>
              <Fail className={classes.errorIconStyle} />
              <HvTypography>{t("Projects.MinimumOneOwner")}</HvTypography>
            </HvPanel>
          )}
          <div className={classes.actionStyleContainer}>
            {
              hasAccessPermissionAddMember && 
              (
                <HvDialogActions className={classes.actionStyle}>
                  <>
                      <HvButton
                        id="cancel"
                        variant="secondaryGhost"
                        onClick={closeProjectMemberDialog}
                      >
                        {t("Buttons.Cancel")}
                      </HvButton>
                      <HvButton id="submit-btn" type="submit" variant="primary" disabled={loading}>
                        {t("Buttons.Done")}
                      </HvButton>
                  </>
                </HvDialogActions>
              )
            }
            {!isLoading && !isAddToJoinReqPending && (
              <div className={classes.pendingDisclaimerWrapper}>
                <img alt="user-info" src={ICONS.INFO} />
                <HvTypography className={classes.pendingDisclaimerText}>
                  {t("Projects.pendingOwnerApproval")}
                </HvTypography>
              </div>
            )}
          </div>
        </form>
      </HvDialog>
    );
}

ProjectMemberDialog.propTypes = {
    openProjectMemberWindow: PropTypes.bool
};

export default ProjectMemberDialog;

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
    HvLoading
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
        showExpressionExpanded,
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
        newMemberListArray,
        openConfirmationwindow,
        setOpenConfirmationWindow,
        updateProjectRole,
        updateProjectRoleDes,
        memberRoleDetails
    } = useProjectMemberDialog(props);
    const classes = useStyles();
    const appStyles = defaultAppStyles();
    const { t } = useTranslation();

    let userNameStyle = classes.userNameDetails;
    if (openAddMember) {
        userNameStyle = classes.userAddNameDetails
    }
    else if (searchFlag) {
        userNameStyle = classes.userSearchNameDetails
    }

    let roleDescriptionStyle = classes.projectRoleDescription;
    if (openAddMember) {
        roleDescriptionStyle = classes.projectAddRoleDescription
    }
    else if (searchFlag) {
        roleDescriptionStyle = classes.projectSearchRoleDescription
    }

    let projectRoleStyle = classes.projectRoleName
    if (openAddMember) {
        projectRoleStyle = classes.projectAddRoleName
    }
    else if (searchFlag) {
        projectRoleStyle = classes.projectSearchRoleName
    }

    let memberLabelStyle = classes.columnLabel
    if (openAddMember) {
        memberLabelStyle = classes.columnAddLabel
    }
    else if (searchFlag) {
        memberLabelStyle = classes.columnSearchLabel
    }

    let roleDescriptionLabelStyle = classes.columnLabel2
    if (openAddMember) {
        roleDescriptionLabelStyle = classes.columnAddLabel2
    }
    else if (searchFlag) {
        roleDescriptionLabelStyle = classes.columnSearchLabel2
    }

    let projectRoleLabelStyle = classes.columnLabel3
    if (openAddMember) {
        projectRoleLabelStyle = classes.columnAddLabel3
    } else if (searchFlag) {
        projectRoleLabelStyle = classes.columnSearchLabel3
    }


    const getToolTipContent = () => {
        return (
            <div>
                <div>
                    <HvTypography>
                        <li>{OWNER_DESCRIPTION}</li>
                        <li>{EDITOR_DESCRIPTION}</li>
                        <li>{VIEWER_RESTRICTION}</li>
                    </HvTypography>
                </div>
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
                onClick={(e, val) => { getMembersSuggestions(val) }}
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
                        <HvTypography className={userNameStyle}>{getUserName(role?.app_user?.given_name, role?.app_user?.family_name)}</HvTypography>
                    </td>
                    <td>
                        <HvInput
                            key={role?.user_id}
                            className={roleDescriptionStyle}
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
                            name={"projectRole" + [index]}
                            control={control}
                            render={({ field: { name } }) => (
                                <HvDropdown
                                    className={projectRoleStyle}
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
                                        setValue("projectRole" + [index], value, { shouldValidate: true });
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

    const getAllAddedMember = () => {
        return <tbody>
            {memberRoleDetails && memberRoleDetails?.map((role, index) => (
                <tr key={role?.user_id}>
                    <td className={classes.profilePic}>
                        <span>
                            <ProfilePic value={getProfilePic(role?.user_id, role?.app_user?.given_name, role?.app_user?.family_name)}></ProfilePic>
                        </span>
                        <HvTypography className={userNameStyle}>{getUserName(role?.app_user?.given_name, role?.app_user?.family_name)}</HvTypography>
                    </td>
                    <td>
                        <HvInput
                            key={role?.user_id}
                            className={roleDescriptionStyle}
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
                            name={"projectRole" + [index]}
                            control={control}
                            render={({ field: { name } }) => (
                                <HvDropdown
                                    className={projectRoleStyle}
                                    name={name}
                                    status={parseStatus("projectRole" + [index])}
                                    statusMessage={parseStatusMessage("projectRole" + [index])}
                                    values={projectDropdownValues.map(item =>
                                    ({
                                        label: item.label,
                                        value: item.value,
                                        selected: item.value === role?.project_role,
                                        
                                    })
                                    )}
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
                                        <div className={memberLabelStyle}>
                                            <HvTypography
                                                className={classes.columnTextFont}
                                            >
                                                {t("Member")}
                                            </HvTypography>
                                        </div>
                                    </th>
                                    <th>
                                        <div className={roleDescriptionLabelStyle}>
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
                                        <div className={projectRoleLabelStyle}>
                                            <HvTypography
                                                className={classes.columnTextFont}
                                            >
                                                {t("ProjectRole")}
                                            </HvTypography>
                                            <HvTooltip title={<HvTypography>{getToolTipContent()}</HvTypography>}>
                                                <img alt="user-info" src={ICONS.INFO} className={searchFlag ? classes.projectRoleInfo : classes.roleDescInfo}></img>
                                            </HvTooltip>
                                        </div>
                                    </th>
                                </tr>
                            </thead>
                            {openAddMember && getSearchAddMemberBox()}
                            {searchFlag ? getSearchedMember() : getAllAddedMember()}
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
                            id="submit-btn"
                            type="submit"
                            onClick={onSubmit}
                            category="primary"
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

ProjectMemberDialog.propTypes = {
    closeMemberDialog: PropTypes.bool,
    openProjectMemberWindow: PropTypes.bool,
    isLoading: PropTypes.bool
};

export default ProjectMemberDialog;
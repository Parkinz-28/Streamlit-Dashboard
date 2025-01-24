import React from "react";
import { Controller } from "react-hook-form";
import {
    HvDialog,
    HvDialogTitle,
    HvDialogContent,
    HvTypography,
    HvInput,
    HvDialogActions,
    HvButton,
    HvDropdown,
    HvTextArea,
} from "@hitachivantara/uikit-react-core";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";

import useRequestToJoinProject from "./useRequestToJoinProject";

const RequestToJoinProject = (props) => {
    const { 
        t, 
        classes, 
        control,
        containerCss,
        isViewerRole,
        formFieldNames,
        joinProjectDetails,
        memberAccessRoles,
        isOpenRequestToJoinDialog,
        handleSubmit,
        parseStatus,
        parseStatusMessage,
        onSubmitHandler,
        projectRoleChangeHandler,
        roleDescriptionChangeHandler,
        noteDescriptionChangeHandler,
        closeJoinProjectDialogHandler 
    } = useRequestToJoinProject(props);

    const appStyles = defaultAppStyles;

    //To render role description input field.
    const renderRoleDesInput = () => {
        return (
            <Controller
                name={formFieldNames.ROLE_DESCRIPTION}
                control={control}
                render={({ field: { name } }) => (
                    <HvInput
                        id= "requested-role-desc"
                        name={name}
                        status={parseStatus(name)}
                        statusMessage={parseStatusMessage(name)}
                        placeholder={t("Placeholders.EnterMemberDescripton")}
                        onBlur={(event) => roleDescriptionChangeHandler(event)}
                        className={`${appStyles.inputDefaultStyle} ${containerCss.input}`}
                    />
                )}
            />
        );
    };

    //To render user role selection dropdown field.
    const renderRoleDropdown = () => {
        return (
            <Controller
                name={formFieldNames.PROJECT_ROLE}
                control={control}
                render={({ field: { name } }) => (
                    <HvDropdown
                        id = "requested-role"
                        name={name}
                        status={parseStatus(name)}
                        statusMessage={parseStatusMessage(name)}
                        disabled={isViewerRole}
                        values={memberAccessRoles}
                        singleSelectionToggle={false}
                        value={joinProjectDetails?.[formFieldNames.PROJECT_ROLE]}
                        onChange={(selectedNode) => projectRoleChangeHandler(selectedNode)}
                        className={`${appStyles.inputDefaultStyle} ${containerCss.input}`}
                    />
                )}
            />
        );
    };

    //To render text area field to fill the description note.
    const renderNoteTextArea = () => {
        return (
            <Controller
                name={formFieldNames.NOTE_FOR_OWNER}
                control={control}
                render={({ field: { name } }) => (
                    <HvTextArea
                        id = "requested-note-owner"
                        name={name}
                        rows={5}
                        status={parseStatus(name)}
                        statusMessage={parseStatusMessage(name)}
                        placeholder={t("Placeholders.NoteDescription")}
                        onBlur={(event) => noteDescriptionChangeHandler(event)}
                        className={`${appStyles.inputDefaultStyle} ${classes.joinProjectTextarea}`}
                    />
                )}
            />
        );
    };

    //To render the footer action of dialog.
    const renderDialogAction = () => {
        return (
            <HvDialogActions className={classes.actionStyle} id= "requested-dialog-action">
                <HvButton
                    id="cancel"
                    variant="secondaryGhost"
                    onClick={closeJoinProjectDialogHandler}
                >
                    {t("Buttons.Cancel")}
                </HvButton>
                <HvButton
                    id="submit-btn"
                    type="submit"
                    variant="primary"
                >
                    {t("Buttons.SendRequest")}
                </HvButton>
            </HvDialogActions>
        );
    };

    return (
        <HvDialog id = "request-to-join-popup" open={isOpenRequestToJoinDialog} onClose={closeJoinProjectDialogHandler} className={classes.joinProjectDialogPopUp}>
            <HvDialogTitle id="join-project-title" className={classes.dialogTitle}>{t("Projects.RequestToJoin")}</HvDialogTitle>
            <form onSubmit={handleSubmit(onSubmitHandler)} autoComplete="off">
            <HvDialogContent indentContent className={classes.requestContentScrollStyle}>
                    <div className={containerCss.container}>
                        <div className={classes.joinProjectField}>
                            <HvTypography
                                className={classes.columnTextFont}
                                id={"request-role-desctiption"}
                            >
                                {t("RequestToJoin.RoleDesc")}
                            </HvTypography>
                            {renderRoleDesInput()}
                        </div>
                        <div className={classes.joinProjectField}>
                            <HvTypography
                                className={classes.columnTextFont}
                                id={"project-role-selection"}
                            >
                                {t("Projects.ProjectMemberRole")}
                            </HvTypography>
                            {renderRoleDropdown()}
                        </div>
                    </div>
                    <div className={containerCss.container}>
                        <div className={classes.joinProjectField}>
                            <HvTypography
                                className={classes.columnTextFont}
                                id={"request-note-to-projectOwner"}
                            >
                                {t("RequestToJoin.NoteToProjectOwner")}
                            </HvTypography>
                            {renderNoteTextArea()}
                        </div>
                    </div>
                </HvDialogContent>
                {renderDialogAction()}
            </form>
        </HvDialog>
    );
};

export default React.memo(RequestToJoinProject);

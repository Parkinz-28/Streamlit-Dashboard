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
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";

import useRequestToJoinProject from "./useRequestToJoinProject";
import PropTypes from "prop-types";

const RequestToJoinProject = (props) => {
    const { toggleJoinProjectDialog } = props;
    const { 
        t, 
        classes, 
        control,
        containerCss,
        isViewerRole,
        formFieldNames,
        joinProjectDetails,
        openConfirmationWindow,
        handleSubmit,
        parseStatus,
        closeDialog,
        getAllAccessRoles,
        parseStatusMessage,
        onSubmitHandler,
        projectRoleChangeHandler,
        setOpenConfirmationWindow,
        roleDescriptionChangeHandler,
        noteDescriptionChangeHandler,
        closeJoinProjectDialogHandler 
    } = useRequestToJoinProject(props);

    const appStyles = defaultAppStyles();

    //To render role description input field.
    const renderRoleDesInput = () => {
        return (
            <Controller
                name={formFieldNames.ROLE_DESCRIPTION}
                control={control}
                render={({ field: { name } }) => (
                    <HvInput
                        name={name}
                        status={parseStatus(name)}
                        statusMessage={parseStatusMessage(name)}
                        placeholder={t("EnterDescripton")}
                        onChange={(event) => roleDescriptionChangeHandler(event)}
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
                        name={name}
                        status={parseStatus(name)}
                        statusMessage={parseStatusMessage(name)}
                        disabled={isViewerRole}
                        values={getAllAccessRoles(joinProjectDetails?.[formFieldNames.PROJECT_ROLE])}
                        value={joinProjectDetails?.[formFieldNames.PROJECT_ROLE]}
                        onChange={(node) => projectRoleChangeHandler(node)}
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
                        name={name}
                        rows={5}
                        resizable={true}
                        status={parseStatus(name)}
                        statusMessage={parseStatusMessage(name)}
                        placeholder={t("NoteDescription")}
                        onChange={(event) => noteDescriptionChangeHandler(event)}
                        className={`${appStyles.inputDefaultStyle} ${classes.joinProjectTextarea}`}
                    />
                )}
            />
        );
    };

    //To render the footer action of dialog.
    const renderDialogAction = () => {
        return (
            <HvDialogActions className={classes.actionStyle}>
                <HvButton
                    id="cancel"
                    category="ghost"
                    onClick={closeJoinProjectDialogHandler}
                >
                    {t("Cancel")}
                </HvButton>
                <HvButton
                    id="submit-btn"
                    type="submit"
                    category="primary"
                >
                    {t("SendRequest")}
                </HvButton>
            </HvDialogActions>
        );
    };

    return (
        <HvDialog open={toggleJoinProjectDialog} onClose={closeJoinProjectDialogHandler} className={classes.joinProjectDialogPopUp}>
            <HvDialogTitle id="join-project-title" className={classes.dialogTitle}>{t("RequestToJoin")}</HvDialogTitle>
            <form onSubmit={handleSubmit(onSubmitHandler)} autoComplete="off">
                <HvDialogContent className={classes.contentScrollStyle}>
                    <div className={containerCss.container}>
                        <div className={classes.joinProjectField}>
                            <HvTypography
                                className={classes.columnTextFont}
                            >
                                {t("RoleDescription")}
                            </HvTypography>
                            {renderRoleDesInput()}
                        </div>
                        <div className={classes.joinProjectField}>
                            <HvTypography
                                className={classes.columnTextFont}
                            >
                                {t("ProjectRole")}
                            </HvTypography>
                            {renderRoleDropdown()}
                        </div>
                    </div>
                    <div className={containerCss.container}>
                        <div className={classes.joinProjectField}>
                            <HvTypography
                                className={classes.columnTextFont}
                            >
                                {t("NoteToProjectOwner")}
                            </HvTypography>
                            {renderNoteTextArea()}
                        </div>
                    </div>
                </HvDialogContent>
                {renderDialogAction()}
            </form>
            {openConfirmationWindow && (
                <ConfirmationDialogView
                    onConfirmation={closeDialog}
                    confirmationMsg={openConfirmationWindow}
                    setConfirmationMsg={setOpenConfirmationWindow}
                />
            )}
        </HvDialog>
    );
};

RequestToJoinProject.propTypes = {
    toggleJoinProjectDialog: PropTypes.bool,
    setToggleJoinProjectDialog: PropTypes.func
};

export default React.memo(RequestToJoinProject);

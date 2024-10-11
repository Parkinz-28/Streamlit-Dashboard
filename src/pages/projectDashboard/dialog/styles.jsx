import { makeStyles } from "@mui/styles";

const useStyles = makeStyles((theme) => ({
    dialogPopUp: {
        "& .HvDialog-paper": {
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
        borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,

        "& .HvDialogTitle-textWithIcon": {
            marginLeft: 4,
        },
    },
    searchButton: {
        width: "200px",
    },
    searchAdd: {
        display: "flex",
        "& .HvButton-ghost.HvButton-ghostDisabled.HvButton-ghost:hover": {
           border: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
           pointerEvents: "none"
        }
    },
    addToProjectButtonWrapper: {
        position: "absolute",
        top: "16px",
        right: "64px",
        "& .HvButton-ghostDisabled": {
            border: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
            pointerEvents: "none"
        }
    },
    addToProjectButton: {
        marginLeft: "auto",
        border: `1px solid ${theme.hv.palette.accent.acce1}`
    },
    userIcon: {
        height: "48px",
        width: "48px",
        margin: "0px 5px"
    },
    addButton: {
        border: `1px solid ${theme.hv.palette.accent.acce1}`
    },
    columnTextFont: {
        fontSize: "14px",
        backgroundColor: "transparent",
        fontWeight: "bold"
    },
    infoText: {
        margin: "10px 0px 0px 0px"
    },
    actionStyleContainer: {
        position: "absolute", 
        bottom: "0", 
        width: "100%"
    },
    actionStyle: {
        "&.HvDialogActions-root": {
            borderTop: `1px solid${theme.hv.palette.atmosphere.atmo4}`
        }
    },
    profilePicSearch: {
        margin: "12px 0px 0px -12px",
        "& .HvAvatar-status": {
            "& .HvAvatar-SM": {
                width: "24px",
                height: "24px"
            }
        }
    },
    userNameDetailsSearch: {
        margin: "24px 70px 0px 5px",
        fontSize: "12px"
    },
    suggestInput: {
        "& .HvSuggestions-list": {
            width: "300px",
            maxHeight: "180px",
            overflowY: "auto",
            margin: "35px -300px",
            "& .HvListItem-root.HvListItem-condensed": {
                marginBottom: "10px"
            }
        }
    },
    contentScrollStyle: {
        height: "355px",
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
        overflowY: "auto",
        overflow: "hidden",
        "& .HvButton-ghost.HvButton-ghostDisabled": {
            border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
            pointerEvents: "none"
        }
    },
    loader: {
        width: "100%",
        height: "260px"
    },
    roleDescInfo: {
        width: "32px",
        height: "32px",
    },
    searchAddMember: {
      width: "300px"
    },
    accessMessage: {
        width: "300px"
    },
    accessMessageRequest: {
        display: "flex",
        margin: "25px 0px 0px 0px"
    },
    getAccessLabel: {
        margin: "0px 5px 0px 0px"
    },
    linkLabel: {
        textDecoration: "underline",
        color: `${theme.hv.palette.accent.acce2} !important`,
        "&:hover": {
            cursor: "pointer",
        }
    },
    userNameProfileSearch: {
        display: "flex",
        margin: "-16px 0px 0px 0px"
    },
    popperStyle: {
        width: "300px"
    },
    popperInfoStyle: {
        width: "240px"
    },
    tooltipListStyle: {
        padding: "0px 20px",
        lineHeight: "21px"
    },
    restrictedUser: {
        margin: "-2px 0px 0px 5px",
        padding: "2px 4px 2px 4px",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
    },
    errorStyle: {
        display: "flex",
        alignItems: "center",
        padding: "0px",
        position: "absolute",
        bottom: "65px",
        width: "100%",
        backgroundColor: theme.hv.palette.semantic.sema9,
        "& .color0": {
          fill: theme.hv.palette.accent.acce3,
        },
    },
    errorIconStyle: {
        margin: "0px 8px 0px 0px"
    },
    noUserIcon: {
        height: "48px",
        width: "48px"
    },
    noUserAvailable: {
        display: "flex",
        width: "100%",
        height: "160px",
        justifyContent: "center",
        alignItems: "end"
    },

    //css for members project dialog
    memberProjectDialogPopUp: {
        "& .HvDialog-paper": {
            width: "1000px",
            height: "500px",
            borderRadius: 4,
            overflow: "hidden",
            maxWidth: "1000px"
        },
        "& .HvDialogTitle-root": {
            padding: "16px"
        },
        "& .HvDialog-closeButton": {
            minWidth: "auto ",
            top: "16px",
            right: "16px",
        },
        "& .HvDialogContent-root": {
            padding: "0 16px 20px",
            marginTop: "3px"
        },
        "& .HvDialogActions-root": {
            marginBottom: "0",
            padding: "16px",
            position: "relative",
            float: "left",
            width: "100%"
        }
    },
 
    //For add project role desktop view
    memberProjectButtonContainer_ForDesktop: {
        width: "100%",
        display: "flex",
        flexDirection: "row",
        marginBottom: "15px",
        justifyContent: "space-between"
    },
    memberProjectInputHeaderContainer_ForDesktop: {
        width: "100%",
        display: "flex",
        flexDirection: "row",
        margin: "8px 0",
        position: "sticky",
        zIndex: "100",
        top: "0",
        backgroundColor: theme.hv.palette.atmosphere.atmo1
    },
    unApprovedMemberContainer_ForDesktop: { 
        backgroundColor: "#F4F5F5", 
        padding: "8px", 
        width: "97%",
        marginBottom: "8px" 
    },
    memberProjectInputContainer_ForDesktop_Uapp: {
        width: "100%",
        display: "flex",
        flexDirection: "row",
        marginBottom: "5px"
    },
    memberProjectButtonContainer_ForDesktop_Uapp: {
        width: "100%",
        display: "flex",
        flexDirection: "row",
        padding: "5px 0 5px 5px"
    },
    memberProjectInputContainer_ForDesktop: {
        width: "100%",
        display: "flex",
        flexDirection: "row",
        margin: "18px 0"
    },
    searchAddMemberButton_ForDesktop: {
        width: "100%",
        display: "flex",
        flexDirection: "row",
        marginBottom: "15px"
    },
    header_userProfile_ForDesktop: {
        display: "flex",
        width: "47%",
        alignItems: "center"
    },
    header_userRoleDescription_ForDesktop: {
        display: "flex",
        width: "30%",
        alignItems: "center"
    },
    header_userProjectRole_ForDesktop: {
        display: "flex",
        width: "20%",
        alignItems: "center",
        "& .HvBaseDropdown-selection" : {
            height: "32px"
        }
    },
    field_userProfile_ForDesktop: {
        display: "flex",
        width: "47%",
        height: "32px",
        paddingRight: "7px",
        alignItems: "center",
        paddingLeft: "8px"
    },
    field_userProfile_ForDesktop_Uapp: {
        display: "flex",
        width: "48.3%",
        height: "32px",
        paddingRight: "7px",
        alignItems: "center"
    },
    field_userNote_ForDesktop_Uapp: { 
        display: "flex", 
        alignItems: "center", 
        width: "70%"
    },
    field_buttonSection_ForDesktop_Uapp: {
        marginLeft: "auto",
        "& .HvButton-root": {
            padding: "0 10px 0 0"
        }
    },
    approve_button_Uapp: {
        color: "#3C840D", 
        border: "1px solid #3C840D"
    },
    reject_button_Uapp: {
        color: "#C62828", 
        border: "1px solid #C62828", 
        marginLeft: "5px"
    },
    field_userProfile_icon_ForDesktop: {
        margin: "2px 5px 0px 0px",
        "& .HvAvatar-status.HvAvatar-SM" : {
            width: "32px",
            height: "32px"
        }
    },
    field_userProfile_Name_ForDesktop: {
        flex: "1",
        display: "flex",
        marginLeft: "2.5px",
        fontWeight: "bold",
        fontSize: "14px"
    },
    field_userRoleDescription_ForDesktop: {
        width: "30%",
        paddingRight: "7px",
        "& .HvBaseInput-inputRootDisabled" : {
            background: "none"
        }
    },
    field_userRoleDescription_ForDesktop_Uapp: {
        width: "31.4%",
        paddingRight: "7px",
        "& .HvBaseInput-inputRootDisabled" : {
            background: "none"
        }
    },
    field_userProjectRole_ForDesktop: {
        width: "20%",
        paddingRight: "7px",
        "& .HvBaseDropdown-selection" : {
            height: "32px"
        }
    },
    field_userProjectRole_ForDesktop_Uapp: {
        width: "20.3%",
        "& .HvBaseDropdown-selection" : {
            height: "32px"
        }
    },
    field_dropdownValues_readOnly_wrap: {
        width: "20%"
    },
    field_dropdownValues_readOnly: {
        width: "100%",
        margin: "8px 0 0",
    },
    field_inputValues_readOnly_wrap: {
        width: "30%"
    },
    field_inputValues_readOnly: {
        width: "100%",
        margin: "8px 0 0",
        wordWrap: "break-word",
    },
    noResultFound: {
        width: "10vw",
        margin: "7vw 27vw"
    },

    //css for join project dialog
    joinProjectDialogPopUp: {
        "& .HvDialog-paper": {
            width: "600px",
            height: "400px",
            borderRadius: 4,
            overflow: "hidden"
        },
        "& .HvDialog-closeButton": {
            minWidth: "auto ",
            top: "16px",
            right: "16px",
        },
        "& .HvDialogContent-root": {
            padding: "0 11px 16px"
        },
        "& .HvDialogTitle-root": {
            padding: "16px"
        },
        "& .HvBaseDropdown-selection": {
            height: "32px"
        },
        "& .HvDialogActions-root": {
            marginBottom: "0",
            padding: "16px",
            position: "absolute",
            width: "100%",
            bottom: "0"
        }
    },
    joinProjectContainerForDesktop: {
        width: "100%",
        display: "flex",
        flexDirection: "row",
    },
    joinProjectField: {
        margin: "0px 5px 5px",
        width: "100%"
    },
    joinProjectInputDesktop: {
        margin: "8px 0",
        width: "100%",
        borderRadius: "2px",
        "& .HvInput-inputBorderContainer": {
            display: "contents"
        },
        "& .HvInput-adornmentsBox": {
            display: "none"
        }
    },
    joinProjectTextarea: {
        margin: "8px 0",
        borderRadius: "2px",
        "& .HvInput-inputBorderContainer": {
            display: "contents"
        },
        "& .HvInput-adornmentsBox": {
            display: "none"
        },
        "& .HvBaseInput-inputRootMultiline .HvBaseInput-input": {
            padding: "1vh 0.7vw",
            border: "none"
        },
        "& .HvBaseInput-root:hover": {
            "& .HvBaseInput-inputRootMultiline .HvBaseInput-input": {
                border: "none"
            },
        },
        "& .HvBaseInput-root:focus-within": {
            "& .HvBaseInput-inputRootMultiline .HvBaseInput-input": {
                border: "none"
            },
        },
        "& .HvBaseInput-invalid:not(.HvBaseInput-disabled)": {
            "& .HvBaseInput-inputRootMultiline .HvBaseInput-input": {
                border: "none"
            },
        },
    },
    pendingDisclaimerWrapper: {
        backgroundColor: "#D3E3F6", 
        display: "flex", 
        alignItems: "center", 
        height: "32px",
        position: "relative",
        float: "left",
        width: "100%"
    },
    pendingDisclaimerIcon: {
        width: "32px",
        height: "32px"
    },
    pendingDisclaimerText: {
        marginLeft: "5px"
    },
    noResultFoundText: {
        fontSize: "10px",
        fontWeight: "700",
        color: theme.hv.palette.atmosphere.atmo8,
        marginTop: "20px",
        letterSpacing: "0.01em"
    }
}));

export default useStyles;

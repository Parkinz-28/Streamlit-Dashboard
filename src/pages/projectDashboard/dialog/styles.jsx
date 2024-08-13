import { makeStyles } from "@mui/styles";
import { maxHeight } from "@mui/system";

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
        top: "20px",
        right: "65px",
        "& .HvButton-ghostDisabled": {
            border: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
            pointerEvents: "none"
        }
    },
    addToProjectButton: {
        marginLeft: "auto",
        border: `1px solid ${theme.hv.palette.accent.acce1}`
    },
    noResultFoundText: {
        fontWeight: "bold",
        fontSize: "10px",
        lineHeight: "60px",
        color: theme.hv.palette.atmosphere.atmo5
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
            height: "250px",
            overflowY: "auto",
            margin: "35px -300px",
            "& .HvListItem-root.HvListItem-condensed": {
                marginBottom: "10px"
            }
        }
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
        overflowY: "auto",
        overflow: "hidden",
        "& .HvButton-ghost.HvButton-ghostDisabled": {
            border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
            pointerEvents: "none"
        }
    },
    loader: {
        width: "100%",
        height: "200px"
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
            padding: "0 16px 20px"
        },
        "& .HvDialogActions-root": {
            marginBottom: "0",
            padding: "16px",
            position: "absolute",
            width: "100%",
            bottom: "0"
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
        alignItems: "center"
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
        width: "31.3%",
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
    field_dropdownValues_readOnly: {
        width: "20%",
        margin: "8px 0px 0 20px !important",
    },
    field_inputValues_readOnly: {
        width: "20vw",
        margin: "8px 0px 0 20px",
        wordWrap: "break-word",
    },
    noResultFound: {
        width: "10vw",
        margin: "7vw 27vw"
    },
 
    //For add project role mobile view
    memberProjectInputContainer_ForMobile: {
        width: "58vw",
        display: "flex",
        flexDirection: "column",
        marginBottom: "12px"
    },
    field_userProfile_ForMobile: {
        display: "flex",
        margin: "0 0.25vw 7px",
        alignItems: "center"
    },
    field_userProfile_icon_ForMobile: {
        width: "40px"
    },
    field_userProfile_Name_ForMobile: {
        flex: "1",
        marginLeft: "2.5px"
    },
    field_userRoleDescription_ForMobile: {
        marginBottom: "7px"
    },
    field_userProjectRole_ForMobile: {
        marginBottom: "7px"
    },


    //css for join project dialog
    joinProjectDialogPopUp: {
        "& .HvDialog-paper": {
            maxWidth: "52vw",
            maxHeight: "610px",
            borderRadius: 4,
            overflow: "hidden"
        },
        "& .HvDialog-closeButton": {
            minWidth: "auto ",
        },
        "& .HvDialogContent-root": {
            padding: "0 1vw 20px"
        },
        "& .HvDialogTitle-root": {
            padding: "20px 1.5vw"
        },
        "& .HvBaseDropdown-selection": {
            height: "31.5px"
        }
    },
    joinProjectContainerForDesktop: {
        width: "50vw",
        display: "flex",
        flexDirection: "row",
        "& .HvTextArea-inputResizable": {
            width: "47.3vw",
            maxWidth: "47.3vw"
        }
    },
    joinProjectContainerForMobile: {
        width: "50vw",
        display: "flex",
        flexDirection: "column",
        "& .HvTextArea-inputResizable": {
            width: "47.3vw",
            maxWidth: "47.3vw"
        }
    },
    joinProjectField: {
        margin: "0px 0.5vw 12px",
    },
    joinProjectInputDesktop: {
        margin: "7px 0",
        width: "24vw",
        borderRadius: "2px",
        "& .HvInput-inputBorderContainer": {
            display: "contents"
        },
        "& .HvInput-adornmentsBox": {
            display: "none"
        }
    },
    joinProjectInputMobile: {
        margin: "7px 0",
        width: "49vw",
        borderRadius: "2px",
        "& .HvInput-inputBorderContainer": {
            display: "contents"
        },
        "& .HvInput-adornmentsBox": {
            display: "none"
        }
    },
    joinProjectTextarea: {
        margin: "7px 0",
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
        }
    },
    pendingDisclaimerWrapper: {
        backgroundColor: "#D3E3F6", 
        display: "flex", 
        alignItems: "center", 
        height: "32px",
        position: "absolute",
        bottom: "0",
        width: "100%"
    },
    pendingDisclaimerIcon: {
        width: "32px",
        height: "32px"
    },
    pendingDisclaimerText: {
        marginLeft: "5px"
    }
}));

export default useStyles;

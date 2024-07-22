import { makeStyles } from "@mui/styles";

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
    addToProjectButtonWrapper: {
        position: "absolute",
        top: "20px",
        right: "65px"
    },
    addToProjectButton: {
        marginLeft: "auto",
        border: `1px solid ${theme.hv.palette.accent.acce1}`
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
        },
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
        margin: "-10px 0px 0px -10px",
        fontWeight: "bold"
    },
    columnLabel2: {
        fontSize: "14px",
        position: "sticky",
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        margin: "2px 0px 0px 0px",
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
        margin: "-10px 0px 0px -10px",
        fontWeight: "bold"
    },
    columnAddLabel2: {
        fontSize: "14px",
        position: "sticky",
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        margin: "2px 0px 0px -207px",
        fontWeight: "bold",
        display: "flex",
        zIndex: "100"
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
        margin: "20px 70px 0px 5px",
        fontSize: "14px",
        fontWeight: "bold"
    },
    projectRoleName: {
        width: "180px",
        margin: "12px 0px 0px 20px",
        borderRadius: "2px",
        "& .HvBaseDropdown-selection": {
            height: "32px",
        }
    },
    projectRoleDescription: {
        margin: "12px 0px 0px 0px",
        width: "280px",
        borderRadius: "2px",
        "& .HvInput-inputBorderContainer": {
            display: "contents"
        },
        "& .HvInput-adornmentsBox": {
            display: "none"
        }
    },
    userSearchNameDetails: {
        margin: "20px 70px 0px 5px",
        fontSize: "14px",
        fontWeight: "bold",
    },
    projectSearchRoleName: {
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
        },
        "& .HvInput-adornmentsBox": {
            display: "none"
        }
    },
    userAddNameDetails: {
        margin: "20px 70px 0px 5px",
        fontSize: "14px",
        fontWeight: "bold",
    },
    projectAddRoleName: {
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
        width: "280px",
        borderRadius: "2px",
        "& .HvInput-inputBorderContainer": {
            display: "contents"
        },
        "& .HvInput-adornmentsBox": {
            display: "none"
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
        overflowY: "auto",
        overflow: "hidden"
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
        margin: "0px 0px 0px 100px"
    },
    roleDescInfo: {
        margin: "-7px 0px 0px 0px"
    },
    projectRoleInfo: {
        margin: "-7px 0px 0px 0px"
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
        color: `${theme.hv.palette.accent.acce2} !important`
    },
    userNameProfile: {
        display: "flex"
    },
    table: {
        width: "100%",
        "& th, td": {  textAlign: "left" },
        "& th": { fontWeight: "bold" }
    },
    tableContainer: {
        maxHeight: "400px",
        overflowY: "auto"
    },
    columnHeader:
    {
        fontWeight: "bold",
        whiteSpace: "nowrap"
    },
    tableRow: {
        "&:nth-of-type(even)": { backgroundColor: theme.palette.background.default }
    },
    warningStyle: {
       "& .HvWarningText-topBorder": {
          borderTop: "0px",
          marginTop: "5px"
        }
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
            padding: "1vh 0.7vw"
        }
    },
}));

export default useStyles;
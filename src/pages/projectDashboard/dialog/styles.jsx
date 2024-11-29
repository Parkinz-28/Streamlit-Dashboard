import { css } from "@emotion/css";
import { theme } from "@hitachivantara/uikit-react-core";

const styles = {
  dialogPopUp: css({
    "& .HvDialog-paper": {
      maxHeight: "610px",
      borderRadius: 4,
      overflow: "hidden",
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
    },
  }),
  dialogTitle: css({
    maxHeight: "64px",
    paddingTop: "20px",
    marginBottom: "15px",
    fontSize: "16px",
    borderBottom: `1px solid ${theme.colors.atmo3}`,

    "& .HvDialogTitle-textWithIcon": {
      marginLeft: 4,
    },
  }),
  searchButton: css({
    width: "200px",
  }),
  searchAdd: css({
    display: "flex",
    "& .HvButton-ghost.HvButton-ghostDisabled.HvButton-ghost:hover": {
      border: `1px solid ${theme.colors.atmo3}`,
      pointerEvents: "none",
    },
  }),
  addToProjectButtonWrapper: css({
    position: "absolute",
    top: "16px",
    right: "64px",
    "& .HvButton-ghostDisabled": {
      border: `1px solid ${theme.colors.atmo3}`,
      pointerEvents: "none",
    },
  }),
  addToProjectButton: css({
    marginLeft: "auto",
    border: `1px solid ${theme.colors.secondary}`,
  }),
  userIcon: css({
    height: "48px",
    width: "48px",
    margin: "0px 5px",
  }),
  columnTextFont: css({
    fontSize: "14px",
    backgroundColor: "transparent",
    fontWeight: "bold",
  }),
  infoText: css({
    margin: "8px 0px 0px 0px",
  }),
  actionStyleContainer: css({
    position: "absolute",
    bottom: "0",
    width: "100%",
  }),
  actionStyle: css({
    "&.MuiDialogActions-root": {
      borderTop: `1px solid ${theme.colors.atmo4}`,
    },
  }),
  profilePicSearch: css({
    margin: "12px 0px 0px -12px",
    "& .HvAvatar-status": {
      "& .HvAvatar-SM": {
        width: "24px",
        height: "24px",
      },
    },
  }),
  userNameDetailsSearch: css({
    margin: "24px 70px 0px 5px",
    fontSize: "12px",
  }),
  suggestInput: css({
    "& .HvSuggestions-list": {
      width: "300px",
      maxHeight: "180px",
      overflowY: "auto",
      margin: "35px -300px",
      "& .HvListItem-root.HvListItem-condensed": {
        marginBottom: "10px",
      },
    },
  }),
  contentScrollStyle: css({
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
      border: `1px solid ${theme.colors.atmo4}`,
      pointerEvents: "none",
    },
  }),
  requestContentScrollStyle: css({
    marginTop:15,
    marginLeft:0,
    paddingRight:16
  }),
  loader: css({
    width: "100%",
    height: "260px",
  }),
  roleDescInfo: css({
    width: "32px",
    height: "32px",
  }),
  searchAddMember: css({
    width: "300px",
  }),
  accessMessage: css({
    width: "300px",
  }),
  accessMessageRequest: css({
    display: "flex",
    margin: "25px 0px 0px 0px",
  }),
  getAccessLabel: css({
    margin: "0px 5px 0px 0px",
  }),
  linkLabel: css({
    textDecoration: "underline",
    color: `${theme.colors.primary} !important`,
    "&:hover": {
      cursor: "pointer",
    },
  }),
  userNameProfileSearch: css({
    display: "flex",
    margin: "-16px 0px 0px 0px",
  }),
  popperStyle: css({
    width: "300px",
  }),
  popperInfoStyle: css({
    width: "240px",
  }),
  tooltipListStyle: css({
    padding: "0px 20px",
    lineHeight: "21px",
  }),
  restrictedUser: css({
    margin: "-2px 0px 0px 5px",
    padding: "2px 4px 2px 4px",
    backgroundColor: theme.colors.atmo3,
  }),
  errorStyle: css({
    display: "flex",
    alignItems: "center",
    padding: "0px",
    position: "absolute",
    bottom: "65px",
    width: "100%",
    backgroundColor: theme.colors.negative_20,
    "& .color0": {
      fill: theme.colors.brand,
    },
  }),
  errorIconStyle: css({
    margin: "0px 8px 0px 0px",
  }),
  noUserIcon: css({
    height: "48px",
    width: "48px",
  }),
  noUserAvailable: css({
    display: "flex",
    width: "100%",
    height: "160px",
    justifyContent: "center",
    alignItems: "end",
  }),

  //css for members project dialog
  memberProjectDialogPopUp: css({
    "& .HvDialog-paper": {
      width: "1000px",
      height: "500px",
      borderRadius: 4,
      overflow: "hidden",
      maxWidth: "1000px",
    },
    "& .HvDialogTitle-root": {
      padding: "16px",
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
      top: "16px",
      right: "16px",
    },
    "& .HvDialogContent-root": {
      padding: "0 16px 20px",
      marginTop: "3px",
    },
    "& .HvDialogActions-root": {
      marginBottom: "0",
      padding: "16px",
      position: "relative",
      float: "left",
      width: "100%",
    },
  }),

  //For add project role desktop view
  memberProjectButtonContainer_ForDesktop: css({
    width: "100%",
    display: "flex",
    flexDirection: "row",
    marginBottom: "15px",
    justifyContent: "space-between",
  }),
  memberProjectInputHeaderContainer_ForDesktop: css({
    width: "100%",
    display: "flex",
    flexDirection: "row",
    margin: "8px 0",
    position: "sticky",
    zIndex: "100",
    top: "0",
    backgroundColor: theme.colors.atmo1,
  }),
  unApprovedMemberContainer_ForDesktop: css({
    backgroundColor: "#F4F5F5",
    padding: "8px",
    width: "97%",
    marginBottom: "8px",
  }),
  memberProjectInputContainer_ForDesktop_Uapp: css({
    width: "100%",
    display: "flex",
    flexDirection: "row",
    marginBottom: "5px",
  }),
  memberProjectButtonContainer_ForDesktop_Uapp: css({
    width: "100%",
    display: "flex",
    flexDirection: "row",
    padding: "5px 0 5px 5px",
  }),
  memberProjectInputContainer_ForDesktop: css({
    width: "100%",
    display: "flex",
    flexDirection: "row",
    margin: "18px 0",
  }),
  searchAddMemberButton_ForDesktop: css({
    width: "100%",
    display: "flex",
    flexDirection: "row",
    marginBottom: "15px",
  }),
  header_userProfile_ForDesktop: css({
    display: "flex",
    width: "47%",
    alignItems: "center",
  }),
  header_userRoleDescription_ForDesktop: css({
    display: "flex",
    width: "30%",
    alignItems: "center",
  }),
  header_userProjectRole_ForDesktop: css({
    display: "flex",
    width: "20%",
    alignItems: "center",
    "& .HvBaseDropdown-selection": {
      height: "32px",
    },
  }),
  field_userProfile_ForDesktop: css({
    display: "flex",
    width: "47%",
    height: "32px",
    paddingRight: "7px",
    alignItems: "center",
    paddingLeft: "8px",
  }),
  field_userProfile_ForDesktop_Uapp: css({
    display: "flex",
    width: "48.3%",
    height: "32px",
    paddingRight: "7px",
    alignItems: "center",
  }),
  field_userNote_ForDesktop_Uapp: css({
    display: "flex",
    alignItems: "center",
    width: "70%",
  }),
  field_buttonSection_ForDesktop_Uapp: css({
    marginLeft: "auto",
    "& .HvButton-root": {
      padding: "0 10px 0 0",
    },
  }),
  approve_button_Uapp: css({
    color: "#3C840D",
    border: "1px solid #3C840D",
  }),
  reject_button_Uapp: css({
    color: "#C62828",
    border: "1px solid #C62828",
    marginLeft: "5px",
  }),
  field_userProfile_icon_ForDesktop: css({
    margin: "2px 5px 0px 0px",
    "& .HvAvatar-status.HvAvatar-SM": {
      width: "32px",
      height: "32px",
    },
  }),
  field_userProfile_Name_ForDesktop: css({
    flex: "1",
    display: "flex",
    marginLeft: "2.5px",
    fontWeight: "bold",
    fontSize: "14px",
  }),
  field_userRoleDescription_ForDesktop: css({
    width: "30%",
    paddingRight: "7px",
    "& .HvBaseInput-inputRootDisabled": {
      background: "none",
    },
  }),
  field_userRoleDescription_ForDesktop_Uapp: css({
    width: "31.4%",
    paddingRight: "7px",
    "& .HvBaseInput-inputRootDisabled": {
      background: "none",
    },
  }),
  field_userProjectRole_ForDesktop: css({
    width: "20%",
    paddingRight: "7px",
    "& .HvBaseDropdown-selection": {
      height: "32px",
    },
  }),
  field_userProjectRole_ForDesktop_Uapp: css({
    width: "20.3%",
    "& .HvBaseDropdown-selection": {
      height: "32px",
    },
  }),
  field_dropdownValues_readOnly_wrap: css({
    width: "20%",
  }),
  field_dropdownValues_readOnly: css({
    width: "100%",
    margin: "8px 0 0",
  }),
  field_inputValues_readOnly_wrap: css({
    width: "30%",
  }),
  field_inputValues_readOnly: css({
    width: "100%",
    margin: "8px 0 0",
    wordWrap: "break-word",
  }),
  noResultFound: css({
    width: "10vw",
    margin: "7vw 27vw",
  }),

  //css for join project dialog
  joinProjectDialogPopUp: css({
    "& .HvDialog-paper": {
      width: "600px",
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
      top: "16px",
      right: "16px",
    },
    "& .HvDialogContent-root": {
      padding: "0 11px 16px",
    },
    "& .HvDialogTitle-root": {
      padding: "16px",
    },
    "& .HvBaseDropdown-selection": {
      height: "32px",
    },
    "& .HvDialogActions-root": {
      marginBottom: "0",
      padding: "16px",
      position: "absolute",
      width: "100%",
      bottom: "0",
    },
  }),
  joinProjectContainerForDesktop: css({
    width: "100%",
    display: "flex",
    flexDirection: "row",
  }),
  joinProjectField: css({
    margin: "0px 5px 5px",
    width: "100%",
  }),
  joinProjectInputDesktop: css({
    margin: "8px 0",
    width: "100%",
    borderRadius: "2px",
    "& .HvInput-inputBorderContainer": {
      display: "contents",
    },
    "& .HvInput-adornmentsBox": {
      display: "none",
    },
  }),
  joinProjectTextarea: css({
    margin: "8px 0",
    borderRadius: "2px",
    "& .HvInput-inputBorderContainer": {
      display: "contents",
    },
    "& .HvInput-adornmentsBox": {
      display: "none",
    },
    "& .HvBaseInput-inputRootMultiline .HvBaseInput-input": {
      padding: "1vh 0.7vw",
      border: "none",
    },
    "& .HvBaseInput-root:hover": {
      "& .HvBaseInput-inputRootMultiline .HvBaseInput-input": {
        border: "none",
      },
    },
    "& .HvBaseInput-root:focus-within": {
      "& .HvBaseInput-inputRootMultiline .HvBaseInput-input": {
        border: "none",
      },
    },
    "& .HvBaseInput-invalid:not(.HvBaseInput-disabled)": {
      "& .HvBaseInput-inputRootMultiline .HvBaseInput-input": {
        border: "none",
      },
    },
  }),
  pendingDisclaimerWrapper: css({
    backgroundColor: "#D3E3F6",
    display: "flex",
    alignItems: "center",
    height: "32px",
    position: "relative",
    float: "left",
    width: "100%",
  }),
  pendingDisclaimerIcon: css({
    width: "32px",
    height: "32px",
  }),
  pendingDisclaimerText: css({
    marginLeft: "5px",
  }),
  noResultFoundText: css({
    fontSize: "10px",
    fontWeight: "700",
    color: theme.colors.secondary_60,
    marginTop: "20px",
    letterSpacing: "0.01em",
  }),
  infoContainer:css({
    display:"flex",
    alignItems:"center"
  })
};

export default styles;

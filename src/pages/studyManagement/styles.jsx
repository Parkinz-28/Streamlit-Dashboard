import { css } from "@emotion/css";
import { theme } from "@hitachivantara/uikit-react-core";

const styles = (isEdit) => ({
  taskDialogPopUp: css({
    "& .HvDialog-paper": {
      width: "800px",
      maxHeight: "800px",
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      display: "none",
    },
  }),
  dialogTitle: css({
    "& .HvDialogTitle-textWithIcon": {
      marginLeft: 4,
    },
  }),
  dropDownList: css({
    "& .HvDropdownList-listContainer": {
      padding: 10,
    },
    "& .HvListItem-gutters": {
      padding: 0,
    },
  }),
  taskContentScrollStyle: css({
    "@media (min-height: 600px)": {
      maxHeight: "calc(370px - ((533px - 100vh) / 2))",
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
    overflowX: "hidden",
    padding: 16,
  }),
  dialogInputs: css({ marginTop: "0px" }),
  actionButtons: css({
    color: theme.colors.atmo1,
    maxHeight: "64px",
  }),
  dialogStyle: css({
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
      marginTop: -4,
      marginRight: -4,
    },
    "& .HvTypography-normalText": {
      fontSize: 14,
      lineHeight: "21px",
    },
    "& .HvDialogActions-spacing": {
      "& :not(:first-child)": {
        marginLeft: 8,
      },
    },
  }),
  groupActionDialogPopUp: css({
    "& .HvDialog-paper": {
      width: "500px",
      maxHeight: "95%",
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      display: isEdit ? "" : "none",
    },
  }),
  actionStyle: css({
    borderTop: `1px solid ${theme.colors.atmo2}`,
    height: 64,
  }),
  groupActionContentStyle: css({
    padding: "0px 16px 16px 26px",
  }),
  taskActionContentStyle: css({
    padding: "0px 16px 16px 56px !important",
  }),
  groupDialogPopUp: css({
    "& .HvDialog-paper": {
      width: "500px",
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      display: "none",
    },
  }),
  inputDefaultStyles: css({
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
    "& .HvBaseInput-inputRoot": {
      height: "32px",
      border: `1px solid ${theme.colors.atmo4}`,
      "&:hover": {
        border: `1px solid ${theme.colors.base2}`,
      },
    },
    "& .HvBaseInput-input": {
      height: "18px",
    },
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
    },
    "& .HvBaseInput-invalid": {
      "& .HvBaseInput-inputRoot": {
        border: `1px solid ${theme.colors.negative}`,
        "&:hover": {
          border: `1px solid ${theme.colors.negative}`,
        },
      },
    },
  }),
  tableView: css({
    display: "flex",
    overflow: "auto",
    height: "75vh",
    width: "calc(86vw - 10px)",
  }),
  centerLoading: css({
    height: "calc(100vh - 50px)",
    width: "calc(100vw - 50px)",
  }),

  tableContainer: css({
    padding: "0px 16px",
    borderTop: "none",
  }),
  actionContainer: css({
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
  }),
  generalText: css({
    display: "inline",
    fontWeight: "lighter",
  }),
  contextSubmenuStyle: css({
    maxWidth: "300px",
    right: "85px",
    top: "30px",
    boxShadow: "0px 2px 12px 0px rgba(65, 65, 65, 0.12)",
    maxHeight: "50vh",
    borderRadius: "4px",
    minWidth: "180px",
    "& .HvListItem-root": {
      height: "30px",
    },
  }),
  popper: css({
    zIndex: 1300,
    display: "flex",
    alignItems: "center",
  }),
  dropdownMenu: css({
    display: "inline-block",
  }),
  stateButton: css({
    "& .HvListItem-withEndAdornment": {
      paddingRight: "15px",
      paddingLeft: "0px",
    },
  }),
});

export default styles;

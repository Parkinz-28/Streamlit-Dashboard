import { makeStyles } from "@mui/styles";

const useConfirmationStyles = makeStyles((theme) => ({
    dialogStyle: {
      "& .HvDialog-paper": {
        maxWidth: 500,
        borderRadius: 4,
      },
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
    },
    titleStyle: {
      padding: 16,
      "& .HvDialogTitle-textWithIcon": {
        marginLeft: 4,
      },
    },
    contentStyle: {
      padding: "0px 62px 16px 52px",
    },
    actionStyle: {
      borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
      padding: 16,
    },
    deleteButton: {
      color: "white",
      backgroundColor: `${theme.hv.palette.accent.acce3}`,
      "&:hover": {
        backgroundColor: `${theme.hv.palette.accent.acce3}`,
      },
    },
  }));
  export default useConfirmationStyles;
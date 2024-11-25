import { css } from "@emotion/css";
import { theme } from "@hitachivantara/uikit-react-core";

const styles = {
    dialogStyle: css({
      "& .HvDialog-paper": {
        maxWidth: 500,
        borderRadius: 4,
      },
      "& .HvDialog-closeButton": {
        minWidth: "auto ",
        marginTop: -4,
        marginRight: -4,
      },
      "& .HvTypography-body": {
        fontSize: 14,
        lineHeight: "21px",
      },
      "& .HvDialogActions-spacing": {
        "& :not(:first-child)": {
          marginLeft: 8,
        },
      },
    }),
    titleStyle: css({
      padding: 16,
      "& .HvDialogTitle-textWithIcon": {
        marginLeft: 4,
      },
    }),
    contentStyle: css({
      padding: "0px 62px 16px 60px",
    }),
    actionStyle: css({
      borderTop: `1px solid ${theme.colors.atmo2}`,
      padding: 16,
    }),
    deleteButton: css({
      color: "white",
      backgroundColor: theme.colors.brand,
      "&:hover": {
        backgroundColor: theme.colors.brand,
      },
    }),
  };
  export default styles;
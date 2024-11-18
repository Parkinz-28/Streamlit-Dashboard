import { css } from "@emotion/css";
import { theme } from "@hitachivantara/uikit-react-core";

const styles = {
  loaderDisplay: css({
    padding: "0 2px 0 2px"
  }),
  NoBindingsErrorContainer:css({
    display: "flex",
    paddingLeft: "20px",
    height: "40px",
    alignItems: "center",
    padding: "10px",
    columnGap: "15px",
    backgroundColor: theme.colors.negative_20
  }),
  flexDisplay: css({
    display: "flex"
  }),
  sourcesContainer: css({
    width: '54%'
  }),
  targetContainer: css({
    width: '46%'
  }),
  dialog_style: css({
    "& .HvDialog-paper": {
      width: "100%",
      maxHeight: "90%",
      maxWidth: '1000px',
      borderRadius: "4px",
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto",
      marginTop: -4,
      marginRight: -4,
    }
  }),
  titleStyle: css({
    borderBottom: `1px solid ${theme.colors.atmo2}`,
    padding: 16,
  }),
  name_Style: css({
    marginTop: "20px",
    marginBottom: "20px",
    "& .HvBaseInput-root": {
      border: `1px solid ${theme.colors.atmo2}`,
    },
    "& .HvBaseInput-inputBorderContainer": {
      display: "none"
    },
  }),
  hasErrorStyle: css({
    justifyContent: "flex-start",
    marginTop: "-20px",
    "& .HvEmptyState-messageContainer": {
      color: theme.colors.brand,
    }, "& .HvEmptyState-root ": {
      justifyContent: "flex-start",
      marginTop: "-20px"
    }
  }),
  action_Style: css({
    borderTop: `1px solid ${theme.colors.atmo2}`,
    padding: 16,
  }),
  themeContainer:css({
    margin:0,
    paddingRight: 16
  })
};

export default styles;

import { css } from "@emotion/css";
import { theme } from "@hitachivantara/uikit-react-core";

export const defaultAppStyles = {
    sampleAppButtonStyle: css({
        padding: 20,
        width: 200,
        height: 20,
        textAlign: "center"
    }),
    inputDefaultStyle: css({
        "& .HvBaseInput-inputRootFocused": {
            boxShadow: 'none'
        },
        "& .HvBaseInput-inputRoot": {
            border: `1px solid ${theme.colors.atmo4}`,
            "&:hover": {
                border: `1px solid ${theme.colors.base2}`,
            }
        },
        "& .HvBaseInput-inputBorderContainer": {
            display: "none",
        },
        "& .HvBaseInput-invalid": {
            "& .HvBaseInput-inputRoot": {
                border: `1px solid ${theme.colors.negative}`,
                "&:hover": {
                    border: `1px solid ${theme.colors.negative}`,
                }
            },
        }
    }),
    secondaryLayoutBtn: css({
        "& .HvButton-root": {
            backgroundColor: theme.colors.atmo2,
            border: 'none',
            '&:hover': {
                background: theme.colors.atmo3,
                border: 'none'
            }
        }
    }),
    dialogHeight: css({
        "& .HvDialog-paper": {
            maxHeight: "95%",
        },
        "& .HvDialog-paper:not(.fullscreen)": {
            maxHeight: "95%",
        }
    }),
    dialogContentScroller: css({
        minHeight: "100px",
        maxHeight: "calc(100vh - 220px)",
        height: "100%"
    }),
    hidingTagDetails: css({
        display: "none"
    }),
    hidingDom:css( {
        display: "none !important"
    }),
    bindingButtonShawdowStyles: css({
        boxShadow: "none"
    })
};
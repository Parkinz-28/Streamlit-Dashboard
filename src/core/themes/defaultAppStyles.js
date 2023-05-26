import { makeStyles } from "@mui/styles";

export const defaultAppStyles = makeStyles((theme) => ({
    sampleAppButtonStyle: {
        padding: 20,
        width: 200,
        height: 20,
        textAlign: "center"
    },
    inputDefaultStyle: {
        "& .HvBaseInput-inputRootFocused":{
            boxShadow:'none'
          },
        "& .HvBaseInput-inputRoot": {
            border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
            "&:hover": {
                border: `1px solid ${theme.hv.palette.base.base2}`,
            }
        },
        "& .HvBaseInput-inputBorderContainer": {
            display: "none",
        },
        "& .HvBaseInput-invalid": {
            "& .HvBaseInput-inputRoot": {
                border: `1px solid ${theme.hv.palette.semantic.sema4}`,
                "&:hover": {
                    border: `1px solid ${theme.hv.palette.semantic.sema4}`,
                }
            },
        }
    },
    secondaryLayoutBtn: {
        "& .HvButton-root": {
            backgroundColor: theme.hv.palette.atmosphere.atmo2,
            border: 'none',
            '&:hover': {
                background: theme.hv.palette.atmosphere.atmo3,
                border: 'none'
            }
        }
    },
    dialogHeight: {
        "& .HvDialog-paper": {
            maxHeight: "95%",
        },
        "& .HvDialog-paper:not(.fullscreen)": {
            maxHeight: "95%",
        }
    },
    dialogContentScroller: {        
        minHeight: "100px",
        maxHeight: "calc(100vh - 220px)",
        height: "100%"
    },
    hidingTagDetails:{
        display:"none"
    },
    hidingDom:{
        display:"none !important"
    },
    bindingButtonShawdowStyles:{
        boxShadow: "none"
    }
}));
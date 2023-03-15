import { HvListItem } from "@hitachivantara/uikit-react-core";
import MenuItem from '@mui/material/MenuItem';
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { useTheme } from "@mui/styles";
import Popper from "@mui/material/Popper";
import Paper from "@mui/material/Paper";
import ClickAwayListener from "@mui/material/ClickAwayListener";
import MenuList from "@mui/material/MenuList";
import { ESCAPE } from "../../../core/constants";
import { Edit, Delete } from "@hitachivantara/uikit-react-icons";
import { deleteModelDataJson } from "../../../core/utilities/updateBindingDataUtilities";
import { BINDING, DELETE, EDIT } from "../../../core/constants";

const EditDataBindingPopup = (props) => {
  const theme = useTheme();
  const open = Boolean(props.anchorEl);
  const { t } = useTranslation();
  
  const useStyles = makeStyles((theme) => ({
    row1: {
      padding: 0
    },
    row2: {
      padding: 0,
      "& .HvListItem-withStartAdornment":{
        color: theme.hv.palette.accent.acce3
      }
    },
    fontStyle: {
      fontSize: "small",
    },
    editPaper: {
      width: "100px",
      boxShadow: "0 2px 12px rgb(65 65 65 / 30%)",
    }
  }));

  const classes = useStyles();

  const handleClose = () => {
    props.setAnchorEl(null);
  };

  const  keydownHandler = (event) => {
    if (event.key === ESCAPE) {
      handleClose();
    }
  };

  const editButtonHandler = ()=>{
    props.setOpenDataBindingDialog(true);
    handleClose();
  }

  const deleteButtonHandler = ()=>{
    const path = props?.path?.split(".");
    deleteModelDataJson(path, BINDING, props.modelData)
    handleClose();
  }

  return (
    <Popper
      open={open}
      anchorEl={props.anchorEl}
      id="account-popper"
      className={classes.popperProfile}
      onKeyDown={(e) => {
        keydownHandler(e);
      }}
    >
      <Paper className={classes.editPaper} placement="bottomStart">
        <ClickAwayListener onClickAway={handleClose}>
          <MenuList autoFocusItem={open} id="account-menuList">
            <MenuItem className={classes.row1} onClick={editButtonHandler}>
              <HvListItem startAdornment={<Edit/>}>
                {EDIT}
              </HvListItem>
            </MenuItem>
            <MenuItem className={classes.row2} onClick={deleteButtonHandler}>
              <HvListItem startAdornment={<Delete color={["acce3", "acce1"]} />}>
               {DELETE}
              </HvListItem>
            </MenuItem>
           </MenuList>
        </ClickAwayListener>
      </Paper>
    </Popper>
  );
};
export default EditDataBindingPopup;

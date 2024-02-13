import { useTranslation } from "react-i18next";
import { makeStyles } from "@mui/styles";
import {
  HvButton,
  HvPanel,
  HvList,
  HvGrid,
} from "@hitachivantara/uikit-react-core";
import useUserPoppers from "./useUserPoppers";
import { v4 as uuidv4 } from 'uuid';

const useStyles = makeStyles((theme) => ({
  buttonsGroup: {
    display: "flex",
    gap: "10px",
    marginTop: "10px",
  },
  userCheckBoxGroup: {
    marginTop: "5px",
  },
  tagList: {
    maxHeight: "220px",
    padding: "0",
  },
  topContainer: {
    maxHeight: "170px",
    overflowY: "auto",
  },
}));

const UsersPopperView = ({
  setShowContextMenu,
  applyFilterData,
  setApplyFilterData,
  setAnchorEl,
  data,
  setApplyHandler,
  setFilterGroupOpen,
}) => {
  const { t } = useTranslation();
  const pageStyles = useStyles();
  const uid = uuidv4();

  const { userClearData, userApplyFilter, temporaryArray, setTemporaryArray } =
    useUserPoppers({
      setShowContextMenu,
      applyFilterData,
      setApplyFilterData,
      setAnchorEl,
      data,
      setApplyHandler,
      setFilterGroupOpen,
    });

  return (
    <HvPanel className={pageStyles.tagList}>
      <HvGrid className={pageStyles.topContainer}>
        <HvList
          multiSelect
          useSelector
          selectable
          values={temporaryArray}
          key = {uid}
          onChange={(evt) => {
            setTemporaryArray(evt);
          }}
        ></HvList>
      </HvGrid>
      <HvGrid className={pageStyles.buttonsGroup}>
        <HvButton category="secondary" onClick={() => userClearData()}>
          {" "}
          {t("Clear")}
        </HvButton>
        <HvButton category="primary" onClick={() => userApplyFilter()}>
          {" "}
          {t("ApplyFilter")}
        </HvButton>
      </HvGrid>
    </HvPanel>
  );
};

UsersPopperView.propTypes = {};

export { UsersPopperView };
